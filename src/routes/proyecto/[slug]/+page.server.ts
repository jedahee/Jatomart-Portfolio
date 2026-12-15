import { error } from '@sveltejs/kit';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import { createServiceSupabase, getSignedAssetUrl, getSignedImageUrl } from '#lib/server/supabase';
import { sanitizeRichText } from '#lib/server/rich-text';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, url }) => {
	if (!locals.supabase || params.slug.length > 100) throw error(404, 'Project not found.');
	const { data: project } = await locals.supabase
		.from('projects')
		.select('id,title,slug,excerpt,body,tools,external_url,video_url,cover_path,cover_alt,cover_bucket,published_at,updated_at,meta_title,meta_description,category:categories(id,name,slug)')
		.eq('slug', params.slug)
		.eq('status', 'published')
		.eq('visibility', 'public')
		.maybeSingle();
	if (!project) throw error(404, 'Project not found.');
	const normalizedProject = {
		...project,
		category: Array.isArray(project.category) ? project.category[0] ?? null : project.category
	};

	const [{ data: assets }, { data: related }] = await Promise.all([
		locals.supabase.from('project_assets').select('id,storage_bucket,storage_path,alt_text,caption,sort_order').eq('project_id', project.id).order('sort_order'),
		normalizedProject.category
			? locals.supabase
					.from('projects')
					.select('id,title,slug,excerpt,cover_path,cover_bucket,category:categories(id,name,slug)')
					.eq('category_id', normalizedProject.category.id)
					.eq('status', 'published')
					.eq('visibility', 'public')
					.order('sort_order', { ascending: true })
					.neq('id', project.id)
					.limit(3)
			: Promise.resolve({ data: [] })
	]);
	const service = createServiceSupabase();
	const [coverUrl, gallery, relatedProjects] = await Promise.all([
		getSignedImageUrl(service, normalizedProject.cover_path, 1600, 1200, normalizedProject.cover_bucket, 60 * 60 * 24 * 365),
		Promise.all(
			(assets ?? []).map(async (asset, position) => ({
				...asset,
				signedUrl: await getSignedImageUrl(service, asset.storage_path, 1200, 900, asset.storage_bucket),
				fullUrl: await getSignedImageUrl(service, asset.storage_path, 1920, 1440, asset.storage_bucket),
				downloadUrl: await getSignedAssetUrl(service, /-1200\.webp$/.test(asset.storage_path) ? asset.storage_path.replace(/-1200\.webp$/, '-1920.webp') : asset.storage_path, asset.storage_bucket, 300, `${normalizedProject.slug}-${position + 1}.webp`)
			}))
		),
		Promise.all(
			(related ?? []).map(async (item) => ({
				...item,
				category: Array.isArray(item.category) ? item.category[0] ?? null : item.category,
				coverUrl: await getSignedImageUrl(service, item.cover_path, 640, 500, item.cover_bucket)
			}))
		)
	]);
	const siteUrl = PUBLIC_SITE_URL ?? url.origin;
	const bodyHtml = sanitizeRichText(normalizedProject.body ?? '', siteUrl);
	return { project: normalizedProject, bodyHtml, coverUrl, gallery, relatedProjects, canonical: `${siteUrl}/proyecto/${project.slug}` };
};
