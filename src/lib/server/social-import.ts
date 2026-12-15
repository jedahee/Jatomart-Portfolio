export type SocialPlatform = 'instagram' | 'facebook' | 'artstation' | 'youtube' | 'threads' | 'other';

export type PostInspection =
	| {
			accepted: true;
			platform: SocialPlatform;
			platformLabel: string;
			presentation: 'card' | 'video';
			canonicalUrl: string;
			videoId: string | null;
			message: string;
	  }
	| { accepted: false; platform: SocialPlatform | null; message: string };

const youtubeId = /^[A-Za-z0-9_-]{11}$/;
const shortcode = /^[A-Za-z0-9_-]{5,32}$/;
const instagramReserved = new Set(['explore', 'accounts', 'stories', 'direct', 'reels', 'tv', 'p', 'reel', 'about', 'legal']);

function hostIs(host: string, domain: string): boolean {
	return host === domain || host.endsWith(`.${domain}`);
}

function platformFor(host: string): SocialPlatform | null {
	if (hostIs(host, 'youtube.com') || host === 'youtu.be') return 'youtube';
	if (hostIs(host, 'instagram.com')) return 'instagram';
	if (hostIs(host, 'artstation.com')) return 'artstation';
	if (hostIs(host, 'facebook.com') || host === 'fb.watch' || host === 'fb.com') return 'facebook';
	if (hostIs(host, 'threads.com') || hostIs(host, 'threads.net')) return 'threads';
	return null;
}

function inspectYouTube(url: URL): PostInspection {
	const segments = url.pathname.split('/').filter(Boolean);
	let id: string | null = null;
	if (url.hostname === 'youtu.be') id = segments[0] ?? null;
	else if (segments[0] === 'watch') id = url.searchParams.get('v');
	else if (['shorts', 'embed', 'live'].includes(segments[0] ?? '')) id = segments[1] ?? null;
	if (!id || !youtubeId.test(id)) {
		return {
			accepted: false,
			platform: 'youtube',
			message: 'Paste a video link (youtube.com/watch?v=…, youtu.be/… or /shorts/…). Channel links are not posts.'
		};
	}
	return {
		accepted: true,
		platform: 'youtube',
		platformLabel: 'YouTube',
		presentation: 'video',
		canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
		videoId: id,
		message: 'YouTube video detected. Title and thumbnail are requested from the official YouTube oEmbed API.'
	};
}

function inspectInstagram(url: URL): PostInspection {
	const segments = url.pathname.split('/').filter(Boolean);
	const [kind, code] = segments;
	if (['p', 'reel', 'tv'].includes(kind ?? '') && code && shortcode.test(code)) {
		return {
			accepted: true,
			platform: 'instagram',
			platformLabel: 'Instagram',
			presentation: 'card',
			canonicalUrl: `https://www.instagram.com/${kind}/${code}/`,
			videoId: null,
			message:
				'Instagram post detected. Instagram does not allow its titles or images to be stored, so enter the title and cover yourself.'
		};
	}
	if (kind && !instagramReserved.has(kind.toLowerCase())) {
		return {
			accepted: false,
			platform: 'instagram',
			message: 'That is a profile link. Paste a post or reel link (instagram.com/p/… or /reel/…). Profiles belong in the social links.'
		};
	}
	return {
		accepted: false,
		platform: 'instagram',
		message: 'Paste a post or reel link (instagram.com/p/… or /reel/…).'
	};
}

function inspectArtStation(url: URL): PostInspection {
	const segments = url.pathname.split('/').filter(Boolean);
	const isArtwork = (segments[0] === 'artwork' || segments[0] === 'projects') && Boolean(segments[1]);
	if (isArtwork) {
		return {
			accepted: true,
			platform: 'artstation',
			platformLabel: 'ArtStation',
			presentation: 'card',
			canonicalUrl: `https://${url.hostname.toLowerCase()}/${segments[0]}/${segments[1]}`,
			videoId: null,
			message:
				'ArtStation artwork detected. ArtStation has no official metadata API and blocks automated requests, so the title and cover are entered manually.'
		};
	}
	return {
		accepted: false,
		platform: 'artstation',
		message: 'Paste an artwork link (artstation.com/artwork/… or …/projects/…). Profiles belong in the social links.'
	};
}

function inspectGeneric(url: URL, platform: SocialPlatform): PostInspection {
	const hasPath = url.pathname.split('/').filter(Boolean).length > 0;
	if (!hasPath) {
		return { accepted: false, platform, message: 'Paste the link to a specific post.' };
	}
	return {
		accepted: true,
		platform,
		platformLabel: platform === 'facebook' ? 'Facebook' : 'Threads',
		presentation: 'card',
		canonicalUrl: `https://${url.hostname.toLowerCase()}${url.pathname}`,
		videoId: null,
		message: 'Link detected. Enter the title and cover manually; this network has no import.'
	};
}

/**
 * Validates a pasted post URL per platform and returns the canonical link to store.
 * Nothing is fetched here: only the official YouTube oEmbed is called by the caller, and
 * other networks never have their pages or metadata read.
 */
export function inspectPostUrl(raw: string): PostInspection {
	let url: URL;
	try {
		url = new URL(raw.trim());
	} catch {
		return { accepted: false, platform: null, message: 'The URL format is not valid.' };
	}
	if (url.protocol !== 'https:' || url.username || url.password) {
		return { accepted: false, platform: null, message: 'Only public HTTPS URLs are allowed.' };
	}
	const host = url.hostname.toLowerCase();
	const platform = platformFor(host);
	if (!platform) return { accepted: false, platform: null, message: 'Platform not recognized. You can create the post manually.' };
	if (platform === 'youtube') return inspectYouTube(url);
	if (platform === 'instagram') return inspectInstagram(url);
	if (platform === 'artstation') return inspectArtStation(url);
	return inspectGeneric(url, platform);
}
