import { z } from 'zod';
import { sanitizeRichText } from '#lib/server/rich-text';

const optionalUrl = z
	.string()
	.trim()
	.max(500)
	.refine((value) => !value || safeHttpsUrl(value), 'Enter a valid HTTPS URL.')
	.transform((value) => value || null);

function safeHttpsUrl(value: string): boolean {
	try {
		return new URL(value).protocol === 'https:';
	} catch {
		return false;
	}
}

export const projectSchema = z.object({
	title: z.string().trim().min(2).max(180),
	slug: z.string().trim().max(100).optional().default(''),
	excerpt: z.string().trim().max(400).default(''),
	body: z.string().trim().max(60_000).default(''),
	category_id: z.string().uuid().or(z.literal('')).transform((value) => value || null),
	status: z.enum(['draft', 'published', 'archived']),
	visibility: z.enum(['public', 'private', 'protected']),
	featured: z.boolean(),
	external_url: optionalUrl,
	video_url: optionalUrl,
	tools: z.string().max(1000).default(''),
	meta_title: z.string().trim().max(180).default(''),
	meta_description: z.string().trim().max(320).default('')
});

export function slugify(value: string): string {
	return value
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')
		.slice(0, 100);
}

export function parseProjectForm(formData: FormData, siteOrigin = '') {
	const intent = formData.get('intent');
	const requestedStatus =
		typeof intent === 'string' && ['draft', 'published'].includes(intent)
			? intent
			: formData.get('status');
	const parsed = projectSchema.safeParse({
		title: formData.get('title'),
		slug: formData.get('slug') ?? '',
		excerpt: formData.get('excerpt') ?? '',
		body: sanitizeRichText(String(formData.get('body') ?? ''), siteOrigin),
		category_id: formData.get('category_id') ?? '',
		status: requestedStatus ?? 'draft',
		visibility: formData.get('visibility') ?? 'public',
		featured: formData.get('featured') === 'on',
		external_url: formData.get('external_url') ?? '',
		video_url: formData.get('video_url') ?? '',
		tools: formData.get('tools') ?? '',
		meta_title: formData.get('meta_title') ?? '',
		meta_description: formData.get('meta_description') ?? ''
	});

	if (!parsed.success) return { success: false as const, invalid: invalidFieldNames(parsed.error) };
	const slug = slugify(parsed.data.slug || parsed.data.title);
	if (!slug) return { success: false as const, invalid: ['slug', 'title'] };
	const tools = [
		...new Set(
			parsed.data.tools
				.split(/[,\n]/)
				.map((tool) => tool.trim().slice(0, 80))
				.filter(Boolean)
		)
	].slice(0, 30);

	return {
		success: true as const,
		data: {
			...parsed.data,
			slug,
			tools,
			featured: parsed.data.featured && parsed.data.status === 'published' && parsed.data.visibility === 'public'
		}
	};
}

export const allowedImageTypes = new Map([
	['image/jpeg', 'jpg'],
	['image/png', 'png'],
	['image/webp', 'webp'],
	['image/avif', 'avif']
]);

export const maxUploadBytes = 25 * 1024 * 1024;

export function validImage(file: File): boolean {
	return allowedImageTypes.has(file.type) && file.size > 0 && file.size <= maxUploadBytes;
}

/** Says why a file is rejected, so the admin can fix the exact file instead of guessing. */
export function imageProblem(file: File, label: string): string | null {
	if (!allowedImageTypes.has(file.type)) {
		return `${label} must be a JPG, PNG, WebP or AVIF image. This file is ${file.type || 'of an unknown type'}.`;
	}
	if (file.size > maxUploadBytes) return `${label} must be 25 MB or smaller.`;
	return null;
}

export const minAltLength = 3;

export function invalidFieldNames(error: { issues: Array<{ path: PropertyKey[] }> }): string[] {
	return [...new Set(error.issues.map((issue) => String(issue.path[0] ?? '')).filter(Boolean))];
}
