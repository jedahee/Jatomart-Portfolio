import { json, type RequestHandler } from '@sveltejs/kit';
import { inspectPostUrl } from '#lib/server/social-import';

const previewCounts = new Map<string, { count: number; resetAt: number }>();

export const POST: RequestHandler = async (event) => {
	const user = event.locals.user;
	if (!user || user.app_metadata?.role !== 'admin') {
		return json({ error: 'Your session has expired. Sign in again.' }, { status: 401 });
	}
	const length = Number(event.request.headers.get('content-length') ?? 0);
	if (length > 4096) return json({ error: 'The URL is too long.' }, { status: 413 });
	let body: unknown;
	try {
		const text = await event.request.text();
		if (text.length > 4096) return json({ error: 'The URL is too long.' }, { status: 413 });
		body = JSON.parse(text);
	} catch {
		return json({ error: 'Invalid request.' }, { status: 400 });
	}
	if (!body || typeof body !== 'object' || !('url' in body) || typeof body.url !== 'string' || body.url.length > 2000) {
		return json({ error: 'Enter a valid URL.' }, { status: 400 });
	}

	const now = Date.now();
	for (const [key, value] of previewCounts) if (value.resetAt <= now) previewCounts.delete(key);
	const current = previewCounts.get(user.id);
	if (current && current.count >= 30) return json({ error: 'Preview limit reached. Try again in a minute.' }, { status: 429 });
	previewCounts.set(user.id, current ? { ...current, count: current.count + 1 } : { count: 1, resetAt: now + 60_000 });

	const inspection = inspectPostUrl(body.url);
	if (!inspection.accepted) {
		return json({ accepted: false, platform: inspection.platform, title: '', thumbnailUrl: null, message: inspection.message }, { status: 400 });
	}

	if (inspection.platform === 'youtube') {
		try {
			// Only the official YouTube oEmbed endpoint is queried; other networks are never scraped.
			const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(inspection.canonicalUrl)}&format=json`;
			const response = await fetch(endpoint, { signal: AbortSignal.timeout(5000), redirect: 'error' });
			if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
				const metadata = (await response.json()) as { title?: string; thumbnail_url?: string };
				const thumbnail = metadata.thumbnail_url ? new URL(metadata.thumbnail_url) : null;
				return json({
					accepted: true,
					platform: inspection.platform,
					platformLabel: inspection.platformLabel,
					presentation: inspection.presentation,
					canonicalUrl: inspection.canonicalUrl,
					title: typeof metadata.title === 'string' ? metadata.title.slice(0, 180) : '',
					thumbnailUrl: thumbnail?.hostname === 'i.ytimg.com' && thumbnail.protocol === 'https:' ? thumbnail.href : null,
					message: 'Title retrieved from YouTube oEmbed. Check it, then add a local cover if you want to keep the image.'
				});
			}
		} catch {
			// Fall back to the manual flow if the official service does not respond.
		}
		return json({
			accepted: true,
			platform: inspection.platform,
			platformLabel: inspection.platformLabel,
			presentation: inspection.presentation,
			canonicalUrl: inspection.canonicalUrl,
			title: '',
			thumbnailUrl: null,
			message: 'YouTube did not return metadata. The link is saved; complete the title manually.'
		});
	}

	return json({
		accepted: true,
		platform: inspection.platform,
		platformLabel: inspection.platformLabel,
		presentation: inspection.presentation,
		canonicalUrl: inspection.canonicalUrl,
		title: '',
		thumbnailUrl: null,
		message: inspection.message
	});
};
