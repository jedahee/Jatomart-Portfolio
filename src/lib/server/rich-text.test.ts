import { describe, expect, it } from 'vitest';
import { looksLikeHtml, plainToHtml, toEditorHtml } from '#lib/rich-text/format';
import { sanitizeRichText } from './rich-text';

describe('plain text migration', () => {
	it('turns legacy line breaks into paragraphs and escapes HTML characters', () => {
		expect(plainToHtml('First line\ncontinues.\n\nSecond <b>paragraph</b>')).toBe(
			'<p>First line<br>continues.</p><p>Second &lt;b&gt;paragraph&lt;/b&gt;</p>'
		);
	});

	it('keeps existing editor HTML untouched', () => {
		const html = '<h2>Title</h2><p>Body with <strong>weight</strong>.</p>';
		expect(looksLikeHtml(html)).toBe(true);
		expect(toEditorHtml(html)).toBe(html);
		expect(toEditorHtml(null)).toBe('');
		expect(toEditorHtml('   ')).toBe('');
	});
});

describe('rich text sanitizing', () => {
	const site = 'https://jatomart.com';

	it('drops scripts, event handlers and unknown tags', () => {
		const html = sanitizeRichText(
			'<p onclick="alert(1)">Hello <script>alert(1)</script><img src=x onerror="alert(1)"><iframe src="https://evil.test"></iframe></p>',
			site
		);
		expect(html).toBe('<p>Hello </p>');
	});

	it('adds target and rel to external links but not to internal ones', () => {
		const external = sanitizeRichText('<p><a href="https://www.artstation.com/jatomart">ArtStation</a></p>', site);
		expect(external).toContain('target="_blank"');
		expect(external).toContain('rel="noopener noreferrer"');

		const internal = sanitizeRichText('<p><a href="/proyecto/demo">Demo</a></p>', site);
		expect(internal).toContain('href="/proyecto/demo"');
		expect(internal).not.toContain('target=');
		expect(internal).not.toContain('rel=');
	});

	it('neutralizes unsafe links and keeps only allowed sizes', () => {
		expect(sanitizeRichText('<p><a href="javascript:alert(1)">Bad</a></p>', site)).toBe('<p><span>Bad</span></p>');
		expect(sanitizeRichText('<p><span data-size="large">Big</span><span data-size="99">Odd</span></p>', site)).toBe(
			'<p><span data-size="large">Big</span><span>Odd</span></p>'
		);
	});

	it('normalizes bold and italic tags and removes empty paragraphs', () => {
		expect(sanitizeRichText('<p><b>Bold</b> and <i>italic</i></p><p><br></p>', site)).toBe(
			'<p><strong>Bold</strong> and <em>italic</em></p>'
		);
	});

	it('keeps underline and block quotes from the editor', () => {
		expect(sanitizeRichText('<p><u>Underlined</u></p><blockquote><p>Quote</p></blockquote>', site)).toBe(
			'<p><u>Underlined</u></p><blockquote><p>Quote</p></blockquote>'
		);
	});
});
