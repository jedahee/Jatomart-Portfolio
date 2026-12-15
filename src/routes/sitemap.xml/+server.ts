// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { RequestHandler } from '@sveltejs/kit';

type SitemapRoute = { loc: string; changefreq: string; priority: string; lastmod?: string };

function xml(value: string) {
	return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

export const GET: RequestHandler = async ({ locals, url }) => {
	let origin = url.origin;
	try {
		if (PUBLIC_SITE_URL) origin = new URL(PUBLIC_SITE_URL).origin;
	} catch {
		// Use the request origin when the variable is not configured yet.
	}

	const routes: SitemapRoute[] = [
		{ loc: `${origin}/`, changefreq: 'weekly', priority: '1.0' },
		{ loc: `${origin}/portfolio`, changefreq: 'weekly', priority: '0.9' },
		{ loc: `${origin}/publicaciones`, changefreq: 'weekly', priority: '0.7' },
		{ loc: `${origin}/recursos`, changefreq: 'monthly', priority: '0.6' }
	];
	if (locals.supabase) {
		const { data: legal } = await locals.supabase
			.from('site_settings')
			.select('privacy_policy_text,legal_notice_text')
			.eq('singleton', true)
			.maybeSingle();
		if (legal?.privacy_policy_text?.trim()) routes.push({ loc: `${origin}/privacidad`, changefreq: 'yearly', priority: '0.2' });
		if (legal?.legal_notice_text?.trim()) routes.push({ loc: `${origin}/aviso-legal`, changefreq: 'yearly', priority: '0.2' });

		const { data: projects } = await locals.supabase
			.from('projects')
			.select('slug,updated_at')
			.eq('status', 'published')
			.eq('visibility', 'public')
			.order('updated_at', { ascending: false })
			.limit(5000);
		for (const project of projects ?? []) {
			routes.push({
				loc: `${origin}/proyecto/${encodeURIComponent(project.slug)}`,
				changefreq: 'monthly',
				priority: '0.8',
				lastmod: project.updated_at
			});
		}
	}

	const entries = routes.map((route) => {
		const lastmod = route.lastmod ? `<lastmod>${xml(route.lastmod)}</lastmod>` : '';
		return `<url><loc>${xml(route.loc)}</loc>${lastmod}<changefreq>${route.changefreq}</changefreq><priority>${route.priority}</priority></url>`;
	});
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' } }
	);
};
