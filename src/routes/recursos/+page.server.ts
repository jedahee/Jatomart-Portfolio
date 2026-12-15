import { createServiceSupabase, getSignedAssetUrl, getSignedImageUrl } from '#lib/server/supabase';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { PageServerLoad } from './$types';

const pageSize = 12;

export const load: PageServerLoad = async ({ locals, url }) => {
	const siteUrl = PUBLIC_SITE_URL ?? url.origin;
	if (!locals.supabase) return { resources: [], categories: [], category: '', page: 1, totalPages: 1, siteUrl };
	const rawPage = Number(url.searchParams.get('pagina') ?? 1);
	const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 1000) : 1;
	const category = (url.searchParams.get('categoria') ?? '').slice(0, 80);
	const [categoriesResult, categoryResult] = await Promise.all([
		locals.supabase.from('categories').select('id,name,slug').eq('content_type', 'resource').eq('is_active', true).order('sort_order'),
		category
			? locals.supabase.from('categories').select('id').eq('content_type', 'resource').eq('slug', category).maybeSingle()
			: Promise.resolve({ data: null, error: null })
	]);

	let query = locals.supabase
		.from('resources')
		.select('id,title,description,resource_type,category:categories(name,slug),external_url,file_path,storage_bucket,cover_path', { count: 'exact' })
		.eq('status', 'published')
		.order('created_at', { ascending: false });
	if (categoryResult.data?.id) query = query.eq('category_id', categoryResult.data.id);
	else if (category) return { resources: [], categories: categoriesResult.data ?? [], category, page: 1, totalPages: 1, siteUrl };
	const from = (page - 1) * pageSize;
	const { data, count } = await query.range(from, from + pageSize - 1);
	const service = createServiceSupabase();
	const resources = await Promise.all(
		(data ?? []).map(async (resource) => ({
			...resource,
			category: Array.isArray(resource.category) ? resource.category[0] ?? null : resource.category,
			fileUrl: await getSignedAssetUrl(service, resource.file_path, resource.storage_bucket ?? 'portfolio-private', 300, true),
			coverUrl: await getSignedImageUrl(service, resource.cover_path, 640, 360)
		}))
	);
	return { resources, categories: categoriesResult.data ?? [], category, page, totalPages: Math.max(1, Math.ceil((count ?? 0) / pageSize)), siteUrl };
};
