import { socialPlatforms } from '#lib/social-links';

export const maxSocialLinks = 12;

export function normalizeSocialUrl(input: string, platformKey: string): string | null {
	const value = input.trim();
	if (!value || value.length > 300) return null;
	const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`;
	let url: URL;
	try {
		url = new URL(withScheme);
	} catch {
		return null;
	}
	if (url.protocol === 'http:') url.protocol = 'https:';
	if (url.protocol !== 'https:' || url.username || url.password) return null;
	const platform = socialPlatforms.find((known) => known.key === platformKey);
	if (!platform) return null;
	if (platform.hosts.length) {
		const host = url.hostname.toLowerCase();
		const matches = platform.hosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
		if (!matches) return null;
	}
	return url.toString();
}
