import { error } from '@sveltejs/kit';
import { z } from 'zod';
import { requireAdmin } from '#lib/server/auth';
import { createServiceSupabase, getSignedImageUrl } from '#lib/server/supabase';
import { sanitizeRichText } from '#lib/server/rich-text';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { locals, params, setHeaders } = event;
	setHeaders({ 'Cache-Control': 'private, no-store, max-age=0', 'X-Robots-Tag': 'noindex, nofollow' });
	const { supabase } = requireAdmin(event);
	if (!uuidSchema.safeParse(params.id).success) throw error(404, 'Project not found.');
	const [{ data: project }, { data: assets }] = await Promise.all([
		supabase.from('projects').select('*,category:categories(name,slug)').eq('id', params.id).maybeSingle(),
		supabase.from('project_assets').select('id,storage_bucket,storage_path,alt_text,caption,sort_order').eq('project_id', params.id).order('sort_order')
	]);
	if (!project) throw error(404, 'Project not found.');
	const service = createServiceSupabase();
	const [coverUrl, gallery] = await Promise.all([
		getSignedImageUrl(service, project.cover_path, 1600, 1200, project.cover_bucket),
		Promise.all((assets ?? []).map(async (asset) => ({
			...asset,
			signedUrl: await getSignedImageUrl(service, asset.storage_path, 1200, 900, asset.storage_bucket)
		})))
	]);
	const bodyHtml = sanitizeRichText(project.body ?? '', PUBLIC_SITE_URL ?? '');
	return { project: { ...project, category: Array.isArray(project.category) ? project.category[0] ?? null : project.category }, bodyHtml, coverUrl, gallery };
};
