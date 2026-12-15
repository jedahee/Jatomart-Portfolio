import { z } from 'zod';
import { error, fail, redirect } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { coverProblem } from '#lib/server/image-fields';
import { uploadPrivateImage, removePrivateFiles } from '#lib/server/uploads';
import { parsePublicationForm } from '#lib/server/publication-form';
import { createServiceSupabase, getSignedImageUrl } from '#lib/server/supabase';
import type { Actions, PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const id = event.params.id;
	if (!uuidSchema.safeParse(id).success) throw error(404, 'Post not found.');
	const [{ data: publication }, { data: categories }] = await Promise.all([
		supabase.from('publications').select('*').eq('id', id).maybeSingle(),
		supabase.from('categories').select('id,name').eq('content_type', 'publication').eq('is_active', true).order('sort_order')
	]);
	if (!publication) throw error(404, 'Post not found.');
	const coverUrl = await getSignedImageUrl(createServiceSupabase(), publication.cover_path, 800, 800);
	return { publication, categories: categories ?? [], coverUrl };
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = requireAdmin(event);
		const id = event.params.id;
		if (!uuidSchema.safeParse(id).success) return fail(404, { error: 'Post not found.' });
		const formData = await event.request.formData();
		const parsed = parsePublicationForm(formData);
		if (!parsed.success) return fail(400, { error: 'Check the highlighted fields. URLs must use HTTPS.', invalid: parsed.invalid });
		const { data: previous } = await supabase.from('publications').select('*').eq('id', id).maybeSingle();
		if (!previous) return fail(404, { error: 'Post not found.' });
		const cover = formData.get('cover');
		const coverFile = cover instanceof File && cover.size > 0 ? cover : null;
		const coverAlt = String(formData.get('cover_alt') ?? '').trim().slice(0, 300);
		const coverIssue = coverProblem(coverFile, coverAlt, { file: 'cover', alt: 'cover_alt', label: 'The cover' });
		if (coverIssue) return fail(400, coverIssue);

		let coverPath = previous.cover_path;
		if (coverFile) {
			const uploaded = await uploadPrivateImage(supabase, coverFile, `publications/${id}`);
			if ('error' in uploaded) return fail(400, { error: uploaded.error });
			coverPath = uploaded.path;
		}

		const { error: updateError } = await supabase.from('publications').update({
			title: parsed.data.title,
			description: parsed.data.description,
			platform: parsed.data.platform,
			platform_label: parsed.data.platform_label,
			presentation: parsed.data.presentation,
			source_url: parsed.data.source_url,
			video_url: parsed.data.video_url,
			category_id: parsed.data.category_id,
			status: parsed.data.status,
			featured: parsed.data.featured,
			published_at: parsed.data.publishedAt,
			cover_path: coverPath,
			cover_alt: coverFile ? coverAlt : (coverAlt || previous.cover_alt)
		}).eq('id', id);
		if (updateError) {
			if (coverFile && coverPath) await removePrivateFiles(supabase, [coverPath]);
			return fail(500, { error: 'Could not save the changes.' });
		}
		if (coverFile && previous.cover_path) await removePrivateFiles(supabase, [previous.cover_path]);
		throw redirect(303, `/admin/publicaciones/${id}`);
	}
};
