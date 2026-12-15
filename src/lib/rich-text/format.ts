export const TEXT_SIZES = ['small', 'large', 'xlarge'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

function escapeHtml(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function looksLikeHtml(value: string): boolean {
	return /<\/?[a-z][\s\S]*>/i.test(value);
}

export function plainToHtml(value: string): string {
	return value
		.trim()
		.split(/\n{2,}/)
		.map((paragraph) => paragraph.trim())
		.filter(Boolean)
		.map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
		.join('');
}

export function toEditorHtml(value: string | null | undefined): string {
	const text = value ?? '';
	if (!text.trim()) return '';
	return looksLikeHtml(text) ? text : plainToHtml(text);
}
