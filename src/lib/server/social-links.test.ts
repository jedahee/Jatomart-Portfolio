import { describe, expect, it } from 'vitest';
import { normalizeSocialUrl } from './social-links';
import { defaultSocialLinks, resolveSocialLinks } from '#lib/social-links';

describe('normalizeSocialUrl', () => {
	it('accepts profile links without a scheme and upgrades http to https', () => {
		expect(normalizeSocialUrl('www.instagram.com/jatomart/', 'instagram')).toBe('https://www.instagram.com/jatomart/');
		expect(normalizeSocialUrl('http://es.linkedin.com/in/jatomart', 'linkedin')).toBe('https://es.linkedin.com/in/jatomart');
	});

	it('rejects a link from another platform than the one selected', () => {
		expect(normalizeSocialUrl('https://www.youtube.com/@jatomart', 'instagram')).toBeNull();
		expect(normalizeSocialUrl('https://evil.example/jatomart', 'artstation')).toBeNull();
	});

	it('rejects unsafe schemes and credentials', () => {
		expect(normalizeSocialUrl('javascript:alert(1)', 'other')).toBeNull();
		expect(normalizeSocialUrl('ftp://www.artstation.com/x', 'artstation')).toBeNull();
		expect(normalizeSocialUrl('https://user:pass@www.threads.com/@jatomart', 'threads')).toBeNull();
	});

	it('accepts any https link for the other platform', () => {
		expect(normalizeSocialUrl('https://www.behance.net/jatomart', 'other')).toBe('https://www.behance.net/jatomart');
	});
});

describe('resolveSocialLinks', () => {
	it('shows the official profiles until a list is saved', () => {
		expect(resolveSocialLinks({})).toEqual(defaultSocialLinks);
		expect(resolveSocialLinks(null)).toEqual(defaultSocialLinks);
	});

	it('keeps a saved list, including an empty one, and drops malformed entries', () => {
		const saved = [
			{ id: 'a', platform: 'vimeo', label: 'Vimeo', url: 'https://vimeo.com/jatomart' },
			{ id: 'b', platform: 'unknown', label: 'Nope', url: 'https://example.com' },
			{ id: 'c', platform: 'x', label: 'X', url: 'http://x.com/jatomart' },
			{ id: 'd', platform: 'x' }
		];
		expect(resolveSocialLinks(saved)).toEqual([{ id: 'a', platform: 'vimeo', label: 'Vimeo', url: 'https://vimeo.com/jatomart' }]);
		expect(resolveSocialLinks([])).toEqual([]);
	});
});
