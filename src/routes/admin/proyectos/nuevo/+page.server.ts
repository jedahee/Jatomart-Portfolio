import { randomUUID } from 'node:crypto';
import { fail, redirect } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { parseProjectForm } from '#lib/server/project-form';
import { coverProblem, galleryProblem } from '#lib/server/image-fields';
import { uploadPrivateImage, removePrivateFiles } from '#lib/server/uploads';
import { hashProjectPassword } from '#lib/server/protected-content';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as privateEnv } from '$env/dynamic/private';
const { PROTECTED_CONTENT_SECRET } = privateEnv;
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const { data } = await supabase
		.from('categories')
		.select('id,name')
		.eq('content_type', 'project')
		.eq('is_active', true)
		.order('sort_order');
	const requested = event.url.searchParams.get('visibilidad');
	const initialVisibility: 'public' | 'private' | 'protected' =
		requested === 'protected' || requested === 'private' ? requested : 'public';
	return { categories: data ?? [], initialVisibility };
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const projectForm = parseProjectForm(formData, PUBLIC_SITE_URL ?? '');
		if (!projectForm.success) return fail(400, { error: 'Check the highlighted fields. URLs must use HTTPS.', invalid: projectForm.invalid });

		const cover = formData.get('cover');
		const coverFile = cover instanceof File && cover.size > 0 ? cover : null;
		const coverAlt = String(formData.get('cover_alt') ?? '').trim().slice(0, 300);
		const galleryFiles = formData.getAll('gallery').filter((file): file is File => file instanceof File && file.size > 0);
		const galleryAlts = formData.getAll('gallery_alt').map((text) => String(text).trim().slice(0, 300));
		const password = String(formData.get('client_password') ?? '');

		const coverIssue = coverProblem(coverFile, coverAlt, { file: 'cover', alt: 'cover_alt', label: 'The cover' });
		if (coverIssue) return fail(400, coverIssue);
		const galleryIssue = galleryProblem(galleryFiles, galleryAlts);
		if (galleryIssue) return fail(400, galleryIssue);
		if (projectForm.data.visibility === 'protected' && password.length < 12) {
			return fail(400, { error: 'To share with clients, set a password of at least 12 characters.', invalid: ['client_password', 'visibility'] });
		}
		if (projectForm.data.visibility === 'protected' && (!PROTECTED_CONTENT_SECRET || Buffer.byteLength(PROTECTED_CONTENT_SECRET) < 32)) {
			return fail(503, { error: 'Configure PROTECTED_CONTENT_SECRET before creating protected projects.' });
		}
		if (password.length > 256) return fail(400, { error: 'The password is too long.', invalid: ['client_password'] });

		const id = randomUUID();
		const createdPaths: string[] = [];
		let coverPath: string | null = null;
		if (coverFile) {
			const uploaded = await uploadPrivateImage(supabase, coverFile, `projects/${id}/cover`);
			if ('error' in uploaded) return fail(400, { error: uploaded.error });
			coverPath = uploaded.path;
			createdPaths.push(uploaded.path);
		}

		const gallery: Array<{ storage_bucket: string; storage_path: string; alt_text: string; sort_order: number }> = [];
		for (let index = 0; index < galleryFiles.length; index += 1) {
			const uploaded = await uploadPrivateImage(supabase, galleryFiles[index], `projects/${id}/gallery`);
			if ('error' in uploaded) {
				await removePrivateFiles(supabase, createdPaths);
				return fail(400, { error: uploaded.error });
			}
			createdPaths.push(uploaded.path);
			gallery.push({
				storage_bucket: 'portfolio-private',
				storage_path: uploaded.path,
				alt_text: galleryAlts[index],
				sort_order: index
			});
		}

		const publishedAt = projectForm.data.status === 'published' ? new Date().toISOString() : null;
		const { error: projectError } = await supabase.from('projects').insert({
			id,
			title: projectForm.data.title,
			slug: projectForm.data.slug,
			excerpt: projectForm.data.excerpt,
			body: projectForm.data.body,
			category_id: projectForm.data.category_id,
			status: projectForm.data.status,
			visibility: projectForm.data.visibility,
			featured: projectForm.data.featured,
			sort_order: Math.floor(Date.now() / 100_000),
			cover_path: coverPath,
			cover_alt: coverAlt,
			cover_bucket: 'portfolio-private',
			video_url: projectForm.data.video_url,
			external_url: projectForm.data.external_url,
			tools: projectForm.data.tools,
			meta_title: projectForm.data.meta_title || null,
			meta_description: projectForm.data.meta_description || null,
			published_at: publishedAt
		});
		if (projectError) {
			await removePrivateFiles(supabase, createdPaths);
			const conflict = projectError.code === '23505';
			return fail(400, conflict ? { error: 'A project with that URL already exists. Change the title or URL.', invalid: ['slug', 'title'] } : { error: 'Could not save the project.' });
		}

		if (gallery.length) {
			const { error } = await supabase.from('project_assets').insert(gallery.map((asset) => ({ ...asset, project_id: id })));
			if (error) {
				await supabase.from('projects').delete().eq('id', id);
				await removePrivateFiles(supabase, createdPaths);
				return fail(500, { error: 'Could not save the gallery.' });
			}
		}

		if (projectForm.data.visibility === 'protected') {
			const passwordHash = await hashProjectPassword(password);
			const { error } = await supabase.from('project_access').insert({ project_id: id, password_hash: passwordHash });
			if (error) {
				await supabase.from('projects').delete().eq('id', id);
				await removePrivateFiles(supabase, createdPaths);
				return fail(500, { error: 'Could not configure protected access.' });
			}
		}

		throw redirect(303, `/admin/proyectos/${id}`);
	}
};
