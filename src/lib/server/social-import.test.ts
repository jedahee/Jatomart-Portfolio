import { describe, expect, it } from 'vitest';
import { inspectPostUrl } from './social-import';

describe('YouTube links', () => {
	it('accepts watch, short and shorts links and normalises them to the canonical watch URL', () => {
		for (const url of [
			'https://www.youtube.com/watch?v=0OwqQvHYysw&utm_source=share',
			'https://youtu.be/0OwqQvHYysw?si=abc',
			'https://m.youtube.com/shorts/0OwqQvHYysw'
		]) {
			const result = inspectPostUrl(url);
			expect(result).toMatchObject({ accepted: true, platform: 'youtube', presentation: 'video', canonicalUrl: 'https://www.youtube.com/watch?v=0OwqQvHYysw' });
		}
	});

	it('rejects channel links, which are not posts', () => {
		const result = inspectPostUrl('https://www.youtube.com/@jatomart');
		expect(result).toMatchObject({ accepted: false, platform: 'youtube' });
	});
});

describe('Instagram links', () => {
	it('accepts post and reel links and strips query strings', () => {
		expect(inspectPostUrl('https://www.instagram.com/p/C8abcDEF12/?igsh=xyz')).toMatchObject({
			accepted: true,
			platform: 'instagram',
			presentation: 'card',
			canonicalUrl: 'https://www.instagram.com/p/C8abcDEF12/'
		});
		expect(inspectPostUrl('https://instagram.com/reel/C8abcDEF12')).toMatchObject({
			accepted: true,
			canonicalUrl: 'https://www.instagram.com/reel/C8abcDEF12/'
		});
	});

	it('rejects profile links and non-post pages with a clear message', () => {
		const profile = inspectPostUrl('https://www.instagram.com/jatomart/');
		expect(profile).toMatchObject({ accepted: false, platform: 'instagram' });
		expect(profile.accepted === false && profile.message).toContain('profile');
		expect(inspectPostUrl('https://www.instagram.com/explore/')).toMatchObject({ accepted: false });
		expect(inspectPostUrl('https://www.instagram.com/p/')).toMatchObject({ accepted: false });
	});
});

describe('ArtStation links', () => {
	it('accepts artwork links on the main site and on the artist subdomain', () => {
		expect(inspectPostUrl('https://www.artstation.com/artwork/vJNNw3')).toMatchObject({
			accepted: true,
			platform: 'artstation',
			presentation: 'card',
			canonicalUrl: 'https://www.artstation.com/artwork/vJNNw3'
		});
		expect(inspectPostUrl('https://jatomart.artstation.com/projects/AbC12?x=1')).toMatchObject({
			accepted: true,
			canonicalUrl: 'https://jatomart.artstation.com/projects/AbC12'
		});
	});

	it('rejects the profile page', () => {
		expect(inspectPostUrl('https://www.artstation.com/jatomart')).toMatchObject({ accepted: false, platform: 'artstation' });
	});
});

describe('other links and safety checks', () => {
	it('accepts Facebook and Threads post links as cards', () => {
		expect(inspectPostUrl('https://www.facebook.com/jatomart/posts/123')).toMatchObject({ accepted: true, platform: 'facebook', presentation: 'card' });
		expect(inspectPostUrl('https://www.threads.net/@jatomart/post/ABC')).toMatchObject({ accepted: true, platform: 'threads' });
	});

	it('rejects unknown hosts, plain HTTP and URLs with credentials', () => {
		expect(inspectPostUrl('https://example.com/post/1')).toMatchObject({ accepted: false, platform: null });
		expect(inspectPostUrl('http://www.youtube.com/watch?v=0OwqQvHYysw')).toMatchObject({ accepted: false });
		expect(inspectPostUrl('https://user:pass@www.youtube.com/watch?v=0OwqQvHYysw')).toMatchObject({ accepted: false });
		expect(inspectPostUrl('not a url')).toMatchObject({ accepted: false, platform: null });
	});

	it('does not treat lookalike hosts as the real platform', () => {
		expect(inspectPostUrl('https://instagram.com.evil.example/p/C8abcDEF12')).toMatchObject({ accepted: false, platform: null });
		expect(inspectPostUrl('https://notyoutube.com/watch?v=0OwqQvHYysw')).toMatchObject({ accepted: false, platform: null });
	});
});
