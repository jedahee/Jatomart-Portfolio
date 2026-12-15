import type { Handle } from '@sveltejs/kit/hooks';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as privateEnv } from '$env/dynamic/private';
const { SUPABASE_URL } = privateEnv;
import { createRequestSupabase } from '#lib/server/supabase';

const PROXIED_STORAGE_PREFIX = '/storage/v1/';

async function proxySupabaseStorage(request: Request, eventUrl: URL): Promise<Response | null> {
	if (request.method !== 'GET' && request.method !== 'HEAD') return null;
	const { pathname, search } = eventUrl;
	if (!pathname.startsWith(PROXIED_STORAGE_PREFIX)) return null;
	const supabaseUrl = SUPABASE_URL;
	if (!supabaseUrl) return new Response('Supabase not configured', { status: 503 });
	let target: URL;
	try {
		target = new URL(pathname + search, supabaseUrl);
	} catch {
		return new Response('Bad request', { status: 400 });
	}
	const headers = new Headers();
	const contentType = request.headers.get('content-type');
	if (contentType) headers.set('content-type', contentType);
	const range = request.headers.get('range');
	if (range) headers.set('range', range);
	const upstream = await fetch(target, { method: request.method, headers, redirect: 'manual' });
	const responseHeaders = new Headers();
	for (const name of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'cache-control', 'etag', 'last-modified']) {
		const value = upstream.headers.get(name);
		if (value) responseHeaders.set(name, value);
	}
	responseHeaders.set('X-Content-Type-Options', 'nosniff');
	return new Response(request.method === 'HEAD' ? null : upstream.body, {
		status: upstream.status,
		headers: responseHeaders
	});
}

function allowedOrigins(eventUrl: URL): Set<string> {
	const origins = new Set<string>([eventUrl.origin]);
	const configured = [process.env.ORIGIN, process.env.PUBLIC_SITE_URL, process.env.TRUSTED_ORIGINS];
	for (const value of configured) {
		if (!value) continue;
		for (const part of value.split(/[\s,]+/)) {
			if (!part) continue;
			try {
				origins.add(new URL(part).origin);
			} catch {
				// Ignore invalid configured origins.
			}
		}
	}
	return origins;
}

function isTrustedRequestOrigin(request: Request, allowed: Set<string>): boolean {
	const origin = request.headers.get('origin');
	if (origin === null) return true;
	if (origin === 'null') {
		// Chrome sends "null" for same-origin plain form posts. Sec-Fetch-Site is set by the browser and cannot be
		// forged by a page, so "same-origin" proves the form came from this site. Otherwise fall back to the referrer.
		if (request.headers.get('sec-fetch-site') === 'same-origin') return true;
		const referer = request.headers.get('referer');
		if (!referer) return false;
		try {
			return allowed.has(new URL(referer).origin);
		} catch {
			return false;
		}
	}
	try {
		return allowed.has(new URL(origin).origin);
	} catch {
		return false;
	}
}

export const handle: Handle = async ({ event, resolve }) => {
	const proxied = await proxySupabaseStorage(event.request, event.url);
	if (proxied) return proxied;

	if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(event.request.method)) {
		const allowed = allowedOrigins(event.url);
		if (!isTrustedRequestOrigin(event.request, allowed)) {
			const received = event.request.headers.get('origin') ?? '(none)';
			console.warn(`Rejected ${event.request.method} ${event.url.pathname}: origin ${received} is not in [${[...allowed].join(', ')}]. Set TRUSTED_ORIGINS to the public URL.`);
			return new Response(`Forbidden: origin ${received} is not allowed. Set TRUSTED_ORIGINS to this site's URL.`, {
				status: 403,
				headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' }
			});
		}
	}

	event.locals.supabase = createRequestSupabase(event.cookies);
	event.locals.user = null;

	if (event.locals.supabase) {
		const { data, error } = await event.locals.supabase.auth.getUser();
		if (!error) event.locals.user = data.user;
	}

	const response = await resolve(event);
	const headers: Record<string, string> = {
		'X-Content-Type-Options': 'nosniff',
		'X-Frame-Options': 'DENY',
		'Referrer-Policy': 'strict-origin-when-cross-origin',
		'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
		'Cross-Origin-Opener-Policy': 'same-origin',
		'Cross-Origin-Resource-Policy': 'same-origin',
		'X-Permitted-Cross-Domain-Policies': 'none'
	};
	if (event.url.pathname.startsWith('/admin') || event.url.pathname.startsWith('/privado/')) {
		headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive';
		headers['Cache-Control'] = 'private, no-store, max-age=0';
	}

	if (process.env.NODE_ENV === 'production' && event.url.protocol === 'https:') {
		headers['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains; preload';
	}

	for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
	return response;
};
