import { z } from 'zod';
import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { removePrivateFiles } from '#lib/server/uploads';
import type { Actions, PageServerLoad } from './$types';
import { createServiceSupabase, getSignedImageUrl } from '#lib/server/supabase';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const search = (event.url.searchParams.get('buscar') ?? '').trim().slice(0, 100);
	const status = event.url.searchParams.get('estado');
	const visibility = event.url.searchParams.get('visibilidad');
	const categoryId = event.url.searchParams.get('categoria');

	let query = supabase
		.from('projects')
		.select('id,title,slug,excerpt,cover_path,cover_bucket,cover_alt,status,visibility,featured,sort_order,updated_at,category:categories(name,slug)')
		.order('sort_order', { ascending: true })
		.order('updated_at', { ascending: false })
		.limit(50);
	if (search) query = query.ilike('title', `%${search.replace(/[%_]/g, '')}%`);
	if (status && ['draft', 'published', 'archived'].includes(status)) query = query.eq('status', status);
	if (visibility && ['public', 'private', 'protected'].includes(visibility)) query = query.eq('visibility', visibility);
	if (categoryId && uuidSchema.safeParse(categoryId).success) query = query.eq('category_id', categoryId);

	const [projectsResult, categoriesResult] = await Promise.all([
		query,
		supabase.from('categories').select('id,name').eq('content_type', 'project').eq('is_active', true).order('sort_order')
	]);

	const service = createServiceSupabase();
	const projects = await Promise.all((projectsResult.data ?? []).map(async (project) => ({
			...project,
			category: Array.isArray(project.category) ? project.category[0] ?? null : project.category,
			coverUrl: await getSignedImageUrl(service, project.cover_path, 224, 168, project.cover_bucket)
		})));
	return {
		projects,
		categories: categoriesResult.data ?? [],
		filters: { search, status: status ?? '', visibility: visibility ?? '', categoryId: categoryId ?? '' }
	};
};

export const actions: Actions = {
	move: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		const direction = String(formData.get('direction') ?? '');
		if (!uuidSchema.safeParse(id).success || !['up', 'down'].includes(direction)) {
			return fail(400, { error: 'Could not reorder the project.' });
		}
		const { error } = await supabase.rpc('move_project', {
			p_project_id: id,
			p_direction: direction
		});
		if (error) return fail(500, { error: 'Could not reorder the project.' });
		return { moved: true };
	},
	delete: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		if (!uuidSchema.safeParse(id).success) return fail(400, { error: 'The project ID is not valid.' });

		const { data: project } = await supabase
			.from('projects')
			.select('id,cover_path')
			.eq('id', id)
			.maybeSingle();
		if (!project) return fail(404, { error: 'Project not found.' });
		const { data: assets } = await supabase.from('project_assets').select('storage_path').eq('project_id', id);

		const { error } = await supabase.from('projects').delete().eq('id', id);
		if (error) return fail(500, { error: 'Could not delete the project.' });
		await removePrivateFiles(
			supabase,
			[project.cover_path, ...(assets ?? []).map((asset) => asset.storage_path)]
		);
		return { deleted: true };
	}
};
