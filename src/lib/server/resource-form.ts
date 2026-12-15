import { z } from 'zod';
import { invalidFieldNames } from '#lib/server/project-form';

const resourceSchema = z.object({
	title: z.string().trim().min(2).max(180),
	description: z.string().trim().max(5000).default(''),
	resource_type: z.enum(['link', 'tutorial', 'download']),
	category_id: z.string().uuid().or(z.literal('')).transform((value) => value || null),
	external_url: z.string().trim().max(2000).refine((value) => {
		if (!value) return true;
		try {
			return new URL(value).protocol === 'https:';
		} catch {
			return false;
		}
	}, 'The link must use HTTPS.'),
	status: z.enum(['draft', 'published', 'archived']),
	tags: z.string().max(500).default('')
});

/** Comma-separated tags: trimmed, de-duplicated, at most 20 of 60 characters each. */
export function parseTags(value: string): string[] {
	return [...new Set(value.split(',').map((tag) => tag.trim().slice(0, 60)).filter(Boolean))].slice(0, 20);
}

/** Keeps letters, digits, dots, dashes and underscores so the stored name is safe to show and download. */
export function safeFileName(name: string): string {
	return name.replace(/[^\p{L}\p{N}._-]/gu, '_').slice(0, 180);
}

export function parseResourceForm(formData: FormData) {
	const parsed = resourceSchema.safeParse({
		title: formData.get('title'),
		description: formData.get('description') ?? '',
		resource_type: formData.get('resource_type') ?? 'download',
		category_id: formData.get('category_id') ?? '',
		external_url: formData.get('external_url') ?? '',
		status: formData.get('status') ?? 'draft',
		tags: formData.get('tags') ?? ''
	});
	if (!parsed.success) return { success: false as const, invalid: invalidFieldNames(parsed.error) };
	return {
		success: true as const,
		data: {
			...parsed.data,
			external_url: parsed.data.external_url || null,
			tags: parseTags(parsed.data.tags)
		}
	};
}
