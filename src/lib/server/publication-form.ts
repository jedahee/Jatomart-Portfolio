import { z } from 'zod';
import { invalidFieldNames } from '#lib/server/project-form';

const optionalUrl = z
	.string()
	.trim()
	.max(2000)
	.refine((value) => {
		if (!value) return true;
		try {
			return new URL(value).protocol === 'https:';
		} catch {
			return false;
		}
	}, 'Enter a valid HTTPS URL.')
	.transform((value) => value || null);

export function parsePublicationForm(formData: FormData) {
	const parsed = z
		.object({
			title: z.string().trim().min(2).max(180),
			description: z.string().trim().max(5000).default(''),
			platform: z.enum(['instagram', 'facebook', 'artstation', 'youtube', 'threads', 'other']),
			platform_label: z.string().trim().max(100).default(''),
			presentation: z.enum(['card', 'embed', 'video']),
			source_url: optionalUrl,
			video_url: optionalUrl,
			category_id: z.string().uuid().or(z.literal('')).transform((value) => value || null),
			status: z.enum(['draft', 'published', 'archived']),
			featured: z.boolean(),
			published_date: z.string().max(10).default('')
		})
		.safeParse({
			title: formData.get('title'),
			description: formData.get('description') ?? '',
			platform: formData.get('platform') ?? 'other',
			platform_label: formData.get('platform_label') ?? '',
			presentation: formData.get('presentation') ?? 'card',
			source_url: formData.get('source_url') ?? '',
			video_url: formData.get('video_url') ?? '',
			category_id: formData.get('category_id') ?? '',
			status: formData.get('status') ?? 'draft',
			featured: formData.get('featured') === 'on',
			published_date: formData.get('published_date') ?? ''
		});

	if (!parsed.success) return { success: false as const, invalid: invalidFieldNames(parsed.error) };
	let publishedAt: string | null = null;
	if (parsed.data.status === 'published') {
		if (parsed.data.published_date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.data.published_date)) {
			const date = new Date(`${parsed.data.published_date}T12:00:00.000Z`);
			if (Number.isNaN(date.getTime())) return { success: false as const, invalid: ['published_date'] };
			publishedAt = date.toISOString();
		} else {
			publishedAt = new Date().toISOString();
		}
	}
	return {
		success: true as const,
		data: { ...parsed.data, publishedAt, featured: parsed.data.featured && parsed.data.status === 'published' }
	};
}
