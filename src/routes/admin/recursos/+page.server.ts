import { z } from 'zod';
import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { removePrivateFiles } from '#lib/server/uploads';
import type { Actions, PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const type = event.url.searchParams.get('tipo');
	const search = (event.url.searchParams.get('buscar') ?? '').trim().slice(0, 100);
	let query = supabase
		.from('resources')
		.select('id,title,resource_type,status,category:categories(name,slug),file_name,external_url,updated_at')
		.order('updated_at', { ascending: false })
		.limit(50);
	if (type && ['link', 'tutorial', 'download'].includes(type)) query = query.eq('resource_type', type);
	if (search) query = query.ilike('title', `%${search.replace(/[%_]/g, '')}%`);
	const { data } = await query;
	return { resources: (data ?? []).map((resource) => ({ ...resource, category: Array.isArray(resource.category) ? resource.category[0] ?? null : resource.category })), type: type ?? '', search };
};

export const actions: Actions = {
	delete: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		if (!uuidSchema.safeParse(id).success) return fail(400, { error: 'The resource is not valid.' });
		const { data } = await supabase.from('resources').select('file_path,cover_path').eq('id', id).maybeSingle();
		if (!data) return fail(404, { error: 'Resource not found.' });
		const { error } = await supabase.from('resources').delete().eq('id', id);
		if (error) return fail(500, { error: 'Could not delete the resource.' });
		await removePrivateFiles(supabase, [data.file_path, data.cover_path]);
		return { deleted: true };
	}
};
