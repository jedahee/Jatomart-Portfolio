import { createServiceSupabase, getSignedImageUrl } from '#lib/server/supabase';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { PageServerLoad } from './$types';

const pageSize = 12;

export const load: PageServerLoad = async ({ locals, url }) => {
	const siteUrl = PUBLIC_SITE_URL ?? url.origin;
	if (!locals.supabase) return { publications: [], page: 1, totalPages: 1, siteUrl };
	const rawPage = Number(url.searchParams.get('pagina') ?? 1);
	const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 1000) : 1;
	const from = (page - 1) * pageSize;
	const { data, count } = await locals.supabase
		.from('publications')
		.select('id,title,description,platform,platform_label,presentation,cover_path,source_url,video_url,published_at', { count: 'exact' })
		.eq('status', 'published')
		.order('featured', { ascending: false })
		.order('published_at', { ascending: false })
		.range(from, from + pageSize - 1);
	const service = createServiceSupabase();
	const publications = await Promise.all(
		(data ?? []).map(async (item) => ({
			...item,
			coverUrl: await getSignedImageUrl(service, item.cover_path, 640, 640)
		}))
	);
	return { publications, page, totalPages: Math.max(1, Math.ceil((count ?? 0) / pageSize)), siteUrl };
};
