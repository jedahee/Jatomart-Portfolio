import { error } from '@sveltejs/kit';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
	if (!locals.supabase) throw error(503, 'The site is not configured.');
	const { data } = await locals.supabase
		.from('site_settings')
		.select('legal_notice_text')
		.eq('singleton', true)
		.maybeSingle();
	const ready = Boolean(data?.legal_notice_text?.trim());
	if (!ready) setHeaders({ 'X-Robots-Tag': 'noindex, nofollow' });
	return { text: data?.legal_notice_text ?? '', ready, canonical: `${PUBLIC_SITE_URL ?? url.origin}/aviso-legal` };
};
