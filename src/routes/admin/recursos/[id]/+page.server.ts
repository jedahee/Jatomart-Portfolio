import { z } from 'zod';
import { error, fail, redirect } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { uploadPrivateImage, uploadPrivateResource, removePrivateFiles } from '#lib/server/uploads';
import { coverProblem } from '#lib/server/image-fields';
import { parseResourceForm, safeFileName } from '#lib/server/resource-form';
import { createServiceSupabase, getSignedAssetUrl, getSignedImageUrl } from '#lib/server/supabase';
import type { Actions, PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const id = event.params.id;
	if (!uuidSchema.safeParse(id).success) throw error(404, 'Resource not found.');
	const [{ data: resource }, { data: categories }] = await Promise.all([
		supabase.from('resources').select('*').eq('id', id).maybeSingle(),
		supabase.from('categories').select('id,name').eq('content_type', 'resource').eq('is_active', true).order('sort_order')
	]);
	if (!resource) throw error(404, 'Resource not found.');
	const service = createServiceSupabase();
	const [coverUrl, fileUrl] = await Promise.all([
		getSignedImageUrl(service, resource.cover_path, 800, 450),
		getSignedAssetUrl(service, resource.file_path, resource.storage_bucket ?? 'portfolio-private', 300, true)
	]);
	return { resource, categories: categories ?? [], coverUrl, fileUrl };
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = requireAdmin(event);
		const id = event.params.id;
		if (!uuidSchema.safeParse(id).success) return fail(404, { error: 'Resource not found.' });
		const formData = await event.request.formData();
		const parsed = parseResourceForm(formData);
		if (!parsed.success) return fail(400, { error: 'Check the highlighted fields. Links must use HTTPS.', invalid: parsed.invalid });
		const { data: previous } = await supabase.from('resources').select('*').eq('id', id).maybeSingle();
		if (!previous) return fail(404, { error: 'Resource not found.' });

		const selectedFile = formData.get('file');
		const newFile = selectedFile instanceof File && selectedFile.size > 0 ? selectedFile : null;
		const removeFile = formData.get('remove_file') === 'on';
		const selectedCover = formData.get('cover');
		const coverFile = selectedCover instanceof File && selectedCover.size > 0 ? selectedCover : null;
		const coverAlt = String(formData.get('cover_alt') ?? '').trim().slice(0, 300);
		const coverIssue = coverProblem(coverFile, coverAlt, { file: 'cover', alt: 'cover_alt', label: 'The cover' });
		if (coverIssue) return fail(400, coverIssue);

		const newPaths: string[] = [];
		let filePath = removeFile ? null : previous.file_path;
		let mimeType = removeFile ? null : previous.mime_type;
		let fileSize = removeFile ? null : previous.file_size;
		let fileName = removeFile ? null : previous.file_name;
		if (newFile) {
			const uploaded = await uploadPrivateResource(supabase, newFile, `resources/${id}`);
			if ('error' in uploaded) return fail(400, { error: uploaded.error });
			filePath = uploaded.path;
			mimeType = uploaded.mimeType;
			fileSize = newFile.size;
			fileName = safeFileName(newFile.name);
			newPaths.push(uploaded.path);
		}
		let coverPath = previous.cover_path;
		if (coverFile) {
			const uploaded = await uploadPrivateImage(supabase, coverFile, `resources/${id}/cover`);
			if ('error' in uploaded) {
				await removePrivateFiles(supabase, newPaths);
				return fail(400, { error: uploaded.error });
			}
			coverPath = uploaded.path;
			newPaths.push(coverPath);
		}
		if (parsed.data.status === 'published' && !filePath && !parsed.data.external_url) {
			await removePrivateFiles(supabase, newPaths);
			return fail(400, { error: 'Add a link or a file before publishing.', invalid: ['file', 'external_url'] });
		}

		const { error: updateError } = await supabase.from('resources').update({
			title: parsed.data.title,
			description: parsed.data.description,
			resource_type: parsed.data.resource_type,
			category_id: parsed.data.category_id,
			external_url: parsed.data.external_url,
			status: parsed.data.status,
			tags: parsed.data.tags,
			file_path: filePath,
			storage_bucket: filePath ? 'portfolio-private' : null,
			file_name: fileName,
			mime_type: mimeType,
			file_size: fileSize,
			cover_path: coverPath,
			cover_alt: coverFile ? coverAlt : (coverAlt || previous.cover_alt)
		}).eq('id', id);
		if (updateError) {
			await removePrivateFiles(supabase, newPaths);
			return fail(500, { error: 'Could not save the changes.' });
		}
		const oldPaths = [
			(newFile || removeFile) ? previous.file_path : null,
			coverFile ? previous.cover_path : null
		];
		await removePrivateFiles(supabase, oldPaths);
		throw redirect(303, `/admin/recursos/${id}`);
	}
};
