export type SocialPlatform = {
	key: string;
	label: string;
	mark: string;
	icon: string | null;
	hosts: string[];
};

export type SocialLink = {
	id: string;
	platform: string;
	label: string;
	url: string;
};

export const socialPlatforms: SocialPlatform[] = [
	{ key: 'instagram', label: 'Instagram', mark: 'IG', icon: '/icons/instagram.svg', hosts: ['instagram.com'] },
	{ key: 'linkedin', label: 'LinkedIn', mark: 'IN', icon: '/icons/linkedin.svg', hosts: ['linkedin.com'] },
	{ key: 'youtube', label: 'YouTube', mark: 'YT', icon: '/icons/youtube.svg', hosts: ['youtube.com', 'youtu.be'] },
	{ key: 'artstation', label: 'ArtStation', mark: 'AS', icon: '/icons/artstation.svg', hosts: ['artstation.com'] },
	{ key: 'threads', label: 'Threads', mark: 'TH', icon: '/icons/threads.svg', hosts: ['threads.com', 'threads.net'] },
	{ key: 'facebook', label: 'Facebook', mark: 'FB', icon: '/icons/facebook.svg', hosts: ['facebook.com', 'fb.com'] },
	{ key: 'x', label: 'X', mark: 'X', icon: '/icons/x.svg', hosts: ['x.com', 'twitter.com'] },
	{ key: 'behance', label: 'Behance', mark: 'BE', icon: null, hosts: ['behance.net'] },
	{ key: 'vimeo', label: 'Vimeo', mark: 'VM', icon: null, hosts: ['vimeo.com'] },
	{ key: 'other', label: 'Other', mark: 'WEB', icon: null, hosts: [] }
];

export const defaultSocialLinks: SocialLink[] = [
	{ id: 'default-instagram', platform: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/jatomart/' },
	{ id: 'default-linkedin', platform: 'linkedin', label: 'LinkedIn', url: 'https://es.linkedin.com/in/jatomart' },
	{ id: 'default-youtube', platform: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@jatomart' },
	{ id: 'default-artstation', platform: 'artstation', label: 'ArtStation', url: 'https://jatomart.artstation.com/' },
	{ id: 'default-threads', platform: 'threads', label: 'Threads', url: 'https://www.threads.com/@jatomart' }
];

export function platformFor(key: string): SocialPlatform {
	return socialPlatforms.find((platform) => platform.key === key) ?? socialPlatforms[socialPlatforms.length - 1];
}

// The profile starts with an empty object; until the admin saves a list, the official profiles are shown.
export function resolveSocialLinks(value: unknown): SocialLink[] {
	if (!Array.isArray(value)) return defaultSocialLinks;
	return value.flatMap((item): SocialLink[] => {
		if (!item || typeof item !== 'object') return [];
		const { id, platform, label, url } = item as Record<string, unknown>;
		if (typeof id !== 'string' || typeof platform !== 'string' || typeof label !== 'string' || typeof url !== 'string') return [];
		if (!socialPlatforms.some((known) => known.key === platform) || !url.startsWith('https://')) return [];
		return [{ id, platform, label, url }];
	});
}
