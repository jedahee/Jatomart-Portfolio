import { createServiceSupabase, getSignedImageUrl } from '#lib/server/supabase';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { PageServerLoad } from './$types';

const pageSize = 12;

export const load: PageServerLoad = async ({ locals, url }) => {
	const siteUrl = PUBLIC_SITE_URL ?? url.origin;
	if (!locals.supabase) return { projects: [], categories: [], category: '', page: 1, totalPages: 1, siteUrl };
	const rawPage = Number(url.searchParams.get('pagina') ?? 1);
	const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 1000) : 1;
	const category = (url.searchParams.get('categoria') ?? '').slice(0, 80);

	const [categoriesResult, categoryResult] = await Promise.all([
		locals.supabase.from('categories').select('id,name,slug').eq('content_type', 'project').eq('is_active', true).order('sort_order'),
		category
			? locals.supabase.from('categories').select('id').eq('content_type', 'project').eq('slug', category).maybeSingle()
			: Promise.resolve({ data: null, error: null })
	]);

	let query = locals.supabase
		.from('projects')
		.select('id,title,slug,excerpt,cover_path,cover_bucket,category:categories(name,slug)', { count: 'exact' })
		.eq('status', 'published')
		.eq('visibility', 'public')
		.order('featured', { ascending: false })
		.order('sort_order', { ascending: true })
		.order('published_at', { ascending: false });
	if (categoryResult.data?.id) query = query.eq('category_id', categoryResult.data.id);
	else if (category) return { projects: [], categories: categoriesResult.data ?? [], category, page: 1, totalPages: 1, siteUrl };

	const from = (page - 1) * pageSize;
	const { data, count } = await query.range(from, from + pageSize - 1);
	const service = createServiceSupabase();
	const projects = await Promise.all(
		(data ?? []).map(async (project) => ({
			...project,
			category: Array.isArray(project.category) ? project.category[0] ?? null : project.category,
			coverUrl: await getSignedImageUrl(service, project.cover_path, 640, 500, project.cover_bucket)
		}))
	);
	return {
		projects,
		categories: categoriesResult.data ?? [],
		category,
		page,
		totalPages: Math.max(1, Math.ceil((count ?? 0) / pageSize)),
		siteUrl
	};
};
