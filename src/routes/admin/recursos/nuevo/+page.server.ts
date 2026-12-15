import { randomUUID } from 'node:crypto';
import { fail, redirect } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { uploadPrivateImage, uploadPrivateResource, removePrivateFiles } from '#lib/server/uploads';
import { coverProblem } from '#lib/server/image-fields';
import { parseResourceForm, safeFileName } from '#lib/server/resource-form';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const { data } = await supabase.from('categories').select('id,name').eq('content_type', 'resource').eq('is_active', true).order('sort_order');
	return { categories: data ?? [] };
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const parsed = parseResourceForm(formData);
		if (!parsed.success) return fail(400, { error: 'Check the highlighted fields. Links must use HTTPS.', invalid: parsed.invalid });
		const id = randomUUID();
		const selectedFile = formData.get('file');
		const resourceFile = selectedFile instanceof File && selectedFile.size > 0 ? selectedFile : null;
		const selectedCover = formData.get('cover');
		const coverFile = selectedCover instanceof File && selectedCover.size > 0 ? selectedCover : null;
		const coverAlt = String(formData.get('cover_alt') ?? '').trim().slice(0, 300);
		const coverIssue = coverProblem(coverFile, coverAlt, { file: 'cover', alt: 'cover_alt', label: 'The cover' });
		if (coverIssue) return fail(400, coverIssue);
		if (parsed.data.status === 'published' && !resourceFile && !parsed.data.external_url) {
			return fail(400, { error: 'Add a link or a file before publishing.', invalid: ['file', 'external_url'] });
		}

		const uploadedPaths: string[] = [];
		let filePath: string | null = null;
		let fileMime: string | null = null;
		if (resourceFile) {
			const uploaded = await uploadPrivateResource(supabase, resourceFile, `resources/${id}`);
			if ('error' in uploaded) return fail(400, { error: uploaded.error });
			filePath = uploaded.path;
			fileMime = uploaded.mimeType;
			uploadedPaths.push(filePath);
		}
		let coverPath: string | null = null;
		if (coverFile) {
			const uploaded = await uploadPrivateImage(supabase, coverFile, `resources/${id}/cover`);
			if ('error' in uploaded) {
				await removePrivateFiles(supabase, uploadedPaths);
				return fail(400, { error: uploaded.error });
			}
			coverPath = uploaded.path;
			uploadedPaths.push(coverPath);
		}
		const fileName = resourceFile ? safeFileName(resourceFile.name) : null;
		const { error } = await supabase.from('resources').insert({
			id,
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
			mime_type: fileMime,
			file_size: resourceFile?.size ?? null,
			cover_path: coverPath,
			cover_alt: coverAlt
		});
		if (error) {
			await removePrivateFiles(supabase, uploadedPaths);
			return fail(500, { error: 'Could not save the resource.' });
		}
		throw redirect(303, `/admin/recursos/${id}`);
	}
};
