import { z } from 'zod';
import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { removePrivateFiles } from '#lib/server/uploads';
import type { Actions, PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const search = (event.url.searchParams.get('buscar') ?? '').trim().slice(0, 100);
	const status = event.url.searchParams.get('estado');
	const type = event.url.searchParams.get('tipo') ?? '';
	const types = ['video', 'embed', 'card'];
	let query = supabase
		.from('publications')
		.select('id,title,platform,platform_label,presentation,status,featured,cover_path,updated_at,source_url,video_url')
		.order('updated_at', { ascending: false })
		.limit(50);
	if (search) query = query.ilike('title', `%${search.replace(/[%_]/g, '')}%`);
	if (status && ['draft', 'published', 'archived'].includes(status)) query = query.eq('status', status);
	if (types.includes(type)) query = query.eq('presentation', type);
	const { data } = await query;
	return { publications: data ?? [], filters: { search, status: status ?? '', type: types.includes(type) ? type : '' } };
};

export const actions: Actions = {
	delete: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		if (!uuidSchema.safeParse(id).success) return fail(400, { error: 'The post is not valid.' });
		const { data } = await supabase.from('publications').select('cover_path').eq('id', id).maybeSingle();
		if (!data) return fail(404, { error: 'Post not found.' });
		const { error } = await supabase.from('publications').delete().eq('id', id);
		if (error) return fail(500, { error: 'Could not delete the post.' });
		await removePrivateFiles(supabase, [data.cover_path]);
		return { deleted: true };
	}
};
