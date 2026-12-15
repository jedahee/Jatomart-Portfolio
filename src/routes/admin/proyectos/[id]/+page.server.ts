import { z } from 'zod';
import { error, fail, redirect } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { parseProjectForm } from '#lib/server/project-form';
import { coverProblem, galleryProblem } from '#lib/server/image-fields';
import { uploadPrivateImage, removePrivateFiles } from '#lib/server/uploads';
import { hashProjectPassword } from '#lib/server/protected-content';
import { createServiceSupabase, getSignedImageUrl } from '#lib/server/supabase';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as privateEnv } from '$env/dynamic/private';
const { PROTECTED_CONTENT_SECRET } = privateEnv;
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { Actions, PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const id = event.params.id;
	if (!uuidSchema.safeParse(id).success) throw error(404, 'Project not found.');
	const [{ data: project }, { data: categories }, { data: assets }, { data: access }] = await Promise.all([
		supabase.from('projects').select('*').eq('id', id).maybeSingle(),
		supabase.from('categories').select('id,name').eq('content_type', 'project').eq('is_active', true).order('sort_order'),
		supabase.from('project_assets').select('id,storage_bucket,storage_path,alt_text,caption,sort_order').eq('project_id', id).order('sort_order'),
		supabase.from('project_access').select('project_id').eq('project_id', id).maybeSingle()
	]);
	if (!project) throw error(404, 'Project not found.');

	const service = createServiceSupabase();
	const signedCover = await getSignedImageUrl(service, project.cover_path, 900, 600, project.cover_bucket);
	const signedGallery = await Promise.all(
		(assets ?? []).map(async (asset) => ({
			...asset,
			signedUrl: await getSignedImageUrl(service, asset.storage_path, 700, 500, asset.storage_bucket)
		}))
	);
	return { project, categories: categories ?? [], gallery: signedGallery, signedCover, accessConfigured: Boolean(access) };
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = requireAdmin(event);
		const id = event.params.id;
		if (!uuidSchema.safeParse(id).success) return fail(404, { error: 'Project not found.' });
		const formData = await event.request.formData();
		const projectForm = parseProjectForm(formData, PUBLIC_SITE_URL ?? '');
		if (!projectForm.success) return fail(400, { error: 'Check the highlighted fields. URLs must use HTTPS.', invalid: projectForm.invalid });

		const { data: previous } = await supabase.from('projects').select('*').eq('id', id).maybeSingle();
		if (!previous) return fail(404, { error: 'Project not found.' });
		const [{ data: access }, { data: highestAsset }] = await Promise.all([
			supabase.from('project_access').select('password_hash').eq('project_id', id).maybeSingle(),
			supabase.from('project_assets').select('sort_order').eq('project_id', id).order('sort_order', { ascending: false }).limit(1).maybeSingle()
		]);

		const cover = formData.get('cover');
		const coverFile = cover instanceof File && cover.size > 0 ? cover : null;
		const coverAlt = String(formData.get('cover_alt') ?? '').trim().slice(0, 300);
		const galleryFiles = formData.getAll('gallery').filter((file): file is File => file instanceof File && file.size > 0);
		const galleryAlts = formData.getAll('gallery_alt').map((text) => String(text).trim().slice(0, 300));
		const password = String(formData.get('client_password') ?? '');
		const removeIds = formData.getAll('remove_asset_ids').map(String);

		if (removeIds.some((assetId) => !uuidSchema.safeParse(assetId).success)) {
			return fail(400, { error: 'The gallery selection is not valid.' });
		}
		const coverIssue = coverProblem(coverFile, coverAlt, { file: 'cover', alt: 'cover_alt', label: 'The cover' });
		if (coverIssue) return fail(400, coverIssue);
		const galleryIssue = galleryProblem(galleryFiles, galleryAlts);
		if (galleryIssue) return fail(400, galleryIssue);
		if (password && password.length < 12) return fail(400, { error: 'The client password must be at least 12 characters.', invalid: ['client_password'] });
		if (password.length > 256) return fail(400, { error: 'The password is too long.', invalid: ['client_password'] });
		if (projectForm.data.visibility === 'protected' && !password && !access) {
			return fail(400, { error: 'Add a password before enabling protected visibility.', invalid: ['client_password', 'visibility'] });
		}
		if (projectForm.data.visibility === 'protected' && (!PROTECTED_CONTENT_SECRET || Buffer.byteLength(PROTECTED_CONTENT_SECRET) < 32)) {
			return fail(503, { error: 'Configure PROTECTED_CONTENT_SECRET before enabling protected projects.' });
		}

		const createdPaths: string[] = [];
		let nextCoverPath = previous.cover_path;
		if (coverFile) {
			const uploaded = await uploadPrivateImage(supabase, coverFile, `projects/${id}/cover`);
			if ('error' in uploaded) return fail(400, { error: uploaded.error });
			nextCoverPath = uploaded.path;
			createdPaths.push(uploaded.path);
		}

		const { data: removedAssets } = removeIds.length
			? await supabase.from('project_assets').select('id,storage_path').eq('project_id', id).in('id', removeIds)
			: { data: [] };
		const gallery = [];
		for (let index = 0; index < galleryFiles.length; index += 1) {
			const uploaded = await uploadPrivateImage(supabase, galleryFiles[index], `projects/${id}/gallery`);
			if ('error' in uploaded) {
				await removePrivateFiles(supabase, createdPaths);
				return fail(400, { error: uploaded.error });
			}
			createdPaths.push(uploaded.path);
			gallery.push({
				project_id: id,
				storage_bucket: 'portfolio-private',
				storage_path: uploaded.path,
				alt_text: galleryAlts[index],
				sort_order: (highestAsset?.sort_order ?? -1) + index + 1
			});
		}

		if (gallery.length) {
			const { error: galleryError } = await supabase.from('project_assets').insert(gallery);
			if (galleryError) {
				await removePrivateFiles(supabase, createdPaths);
				return fail(500, { error: 'Could not save the new gallery.' });
			}
		}

		const changedAccess = previous.visibility !== projectForm.data.visibility || Boolean(password);
		const nextAccessVersion = previous.access_version + (changedAccess ? 1 : 0);
		const nextPublishedAt =
			projectForm.data.status === 'published'
				? previous.published_at ?? new Date().toISOString()
				: null;

		const { error: updateError } = await supabase
			.from('projects')
			.update({
				title: projectForm.data.title,
				slug: projectForm.data.slug,
				excerpt: projectForm.data.excerpt,
				body: projectForm.data.body,
				category_id: projectForm.data.category_id,
				status: projectForm.data.status,
				visibility: projectForm.data.visibility,
				featured: projectForm.data.featured,
				cover_path: nextCoverPath,
				cover_alt: coverFile ? coverAlt : (coverAlt || previous.cover_alt),
				cover_bucket: 'portfolio-private',
				video_url: projectForm.data.video_url,
				external_url: projectForm.data.external_url,
				tools: projectForm.data.tools,
				meta_title: projectForm.data.meta_title || null,
				meta_description: projectForm.data.meta_description || null,
				published_at: nextPublishedAt,
				access_version: nextAccessVersion
			})
			.eq('id', id);

		if (updateError) {
			if (gallery.length) {
				await supabase.from('project_assets').delete().eq('project_id', id).in('storage_path', createdPaths);
			}
			await removePrivateFiles(supabase, createdPaths);
			const conflict = updateError.code === '23505';
			return fail(400, conflict ? { error: 'A project with that URL already exists.', invalid: ['slug'] } : { error: 'Could not save the changes.' });
		}

		if (projectForm.data.visibility === 'protected') {
			if (password) {
				const passwordHash = await hashProjectPassword(password);
				const { error: accessError } = await supabase
					.from('project_access')
					.upsert({ project_id: id, password_hash: passwordHash }, { onConflict: 'project_id' });
				if (accessError) {
					await supabase.from('projects').update({
						status: previous.status,
						visibility: previous.visibility,
						access_version: previous.access_version,
						cover_path: previous.cover_path,
						cover_alt: previous.cover_alt
					}).eq('id', id);
					if (gallery.length) {
						await supabase.from('project_assets').delete().eq('project_id', id).in('storage_path', createdPaths);
					}
					await removePrivateFiles(supabase, createdPaths);
					return fail(500, { error: 'Could not save the protected password.' });
				}
			}
		} else if (access) {
			await supabase.from('project_access').delete().eq('project_id', id);
		}

		if (removeIds.length && removedAssets?.length) {
			const validIds = removedAssets.map((asset) => asset.id);
			await supabase.from('project_assets').delete().eq('project_id', id).in('id', validIds);
			await removePrivateFiles(supabase, removedAssets.map((asset) => asset.storage_path));
		}
		if (coverFile && previous.cover_path) await removePrivateFiles(supabase, [previous.cover_path]);
		throw redirect(303, `/admin/proyectos/${id}`);
	}
};
