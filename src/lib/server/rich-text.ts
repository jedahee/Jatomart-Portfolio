import sanitizeHtml from 'sanitize-html';
import { TEXT_SIZES, toEditorHtml } from '#lib/rich-text/format';

const safeLinkPattern = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

function isExternalLink(href: string, siteOrigin: string): boolean {
	if (!/^https?:\/\//i.test(href)) return false;
	try {
		return new URL(href).origin !== new URL(siteOrigin).origin;
	} catch {
		return true;
	}
}

export function sanitizeRichText(value: string, siteOrigin = ''): string {
	const html = sanitizeHtml(toEditorHtml(value), {
		allowedTags: ['p', 'br', 'h2', 'h3', 'h4', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'blockquote', 'span'],
		allowedAttributes: {
			a: ['href', 'target', 'rel'],
			span: ['data-size']
		},
		allowedSchemes: ['http', 'https', 'mailto'],
		allowProtocolRelative: false,
		transformTags: {
			b: 'strong',
			i: 'em',
			a: (_tagName, attributes) => {
				const href = (attributes.href ?? '').trim();
				if (!safeLinkPattern.test(href)) return { tagName: 'span', attribs: {} as Record<string, string> };
				const external = isExternalLink(href, siteOrigin);
				const attribs: Record<string, string> = { href };
				if (external) {
					attribs.target = '_blank';
					attribs.rel = 'noopener noreferrer';
				}
				return { tagName: 'a', attribs };
			},
			span: (_tagName, attributes) => {
				const size = attributes['data-size'];
				const attribs: Record<string, string> = {};
				if (TEXT_SIZES.includes(size as (typeof TEXT_SIZES)[number])) attribs['data-size'] = size;
				return { tagName: 'span', attribs };
			}
		}
	});
	return html.replace(/<p>(\s|<br\s*\/?>)*<\/p>/gi, '').trim();
}
