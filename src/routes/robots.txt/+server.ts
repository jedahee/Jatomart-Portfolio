// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import type { RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = ({ url }) => {
	let origin = url.origin;
	try {
		if (PUBLIC_SITE_URL) origin = new URL(PUBLIC_SITE_URL).origin;
	} catch {
		// Use the request origin until the canonical URL is configured.
	}
	const body = [
		'User-agent: *',
		'Allow: /',
		'Disallow: /admin/',
		'Disallow: /privado/',
		'Disallow: /api/',
		`Sitemap: ${origin}/sitemap.xml`,
		''
	].join('\n');
	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
	});
};
