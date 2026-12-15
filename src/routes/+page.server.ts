// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as privateEnv } from '$env/dynamic/private';
const { CONTACT_RATE_LIMIT, CONTACT_TO_EMAIL, PROTECTED_CONTENT_SECRET, TURNSTILE_SECRET_KEY } = privateEnv;
import { resolveSocialLinks } from '#lib/social-links';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL, PUBLIC_TURNSTILE_SITE_KEY } = publicEnv;
import { z } from 'zod';
import { fail } from '@sveltejs/kit';
import { createServiceSupabase, getSignedAssetUrl, getSignedImageUrl } from '#lib/server/supabase';
import {
	cleanLine,
	cleanMessage,
	createContactToken,
	createRateLimiter,
	detectSpam,
	messageFingerprint,
	verifyContactToken,
	verifyTurnstile
} from '#lib/server/contact-guard';
import { ownerNotificationMail, visitorConfirmationMail } from '#lib/server/contact-mail';
import { isMailConfigured, sendMail } from '#lib/server/mailer';
import type { Actions, PageServerLoad } from './$types';

const contactFields = ['name', 'email', 'subject', 'message', 'privacy_accepted', 'company_website', 'form_token', 'cf-turnstile-response'];

const contactSchema = z.object({
	name: z.string().trim().min(2).max(120),
	email: z.email().max(254),
	subject: z.string().trim().min(2).max(180),
	message: z.string().trim().min(10).max(5000),
	privacy_accepted: z.literal('on'),
	company_website: z.string().max(300),
	form_token: z.string().max(200),
	'cf-turnstile-response': z.string().max(2048)
});

const contactRateLimit = Number(CONTACT_RATE_LIMIT ?? 5) || 5;
const ipLimiter = createRateLimiter(Math.max(1, contactRateLimit), 15 * 60 * 1000);
const emailLimiter = createRateLimiter(3, 60 * 60 * 1000);
const duplicateLimiter = createRateLimiter(1, 24 * 60 * 60 * 1000);

const genericContactError = 'Please check the fields: all are required, and the message must be at least 10 characters.';

function formField(formData: FormData, name: string): string {
	const value = formData.get(name);
	return typeof value === 'string' ? value : '';
}

function contactFormState() {
	const secretReady = Boolean(PROTECTED_CONTENT_SECRET && Buffer.byteLength(PROTECTED_CONTENT_SECRET) >= 32);
	return {
		contactToken: secretReady && PROTECTED_CONTENT_SECRET ? createContactToken(PROTECTED_CONTENT_SECRET) : '',
		turnstileSiteKey: TURNSTILE_SECRET_KEY ? (PUBLIC_TURNSTILE_SITE_KEY ?? '') : ''
	};
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const profileFallback = {
		full_name: 'José Antonio Tomás Naranjo',
		role: '3D Artist & Rigger',
		bio: '',
		journey: '',
		specialties: [] as string[],
		tools: [] as string[],
		avatar_path: null as string | null,
		avatar_alt: 'Portrait of José Antonio Tomás Naranjo',
		avatarUrl: '/images/linkedin-profile-reference.jpg',
		social_links: {}
	};

	if (!locals.supabase) {
		return {
			profile: profileFallback,
			socialLinks: resolveSocialLinks(profileFallback.social_links),
			projects: [],
			categories: [],
			publications: [],
			resources: [],
			site: null,
			privacyReady: false,
			siteUrl: PUBLIC_SITE_URL ?? url.origin,
			...contactFormState()
		};
	}

	const [profileResult, categoryResult, projectResult, publicationResult, resourceResult, siteResult] =
		await Promise.all([
			locals.supabase.from('profiles').select('*').limit(1).maybeSingle(),
			locals.supabase
				.from('categories')
				.select('id,name,slug,sort_order')
				.eq('content_type', 'project')
				.eq('is_active', true)
				.order('sort_order'),
			locals.supabase
				.from('projects')
				.select('id,title,slug,excerpt,cover_path,cover_bucket,featured,category:categories(name,slug)')
				.eq('status', 'published')
				.eq('visibility', 'public')
				.order('featured', { ascending: false })
				.order('sort_order', { ascending: true })
				.order('published_at', { ascending: false })
				.limit(20),
			locals.supabase
				.from('publications')
				.select('id,title,description,platform,platform_label,presentation,cover_path,source_url,video_url')
				.eq('status', 'published')
				.order('featured', { ascending: false })
				.order('published_at', { ascending: false })
				.limit(3),
			locals.supabase
				.from('resources')
				.select('id,title,description,category:categories(name,slug),external_url,file_path,storage_bucket,cover_path')
				.eq('status', 'published')
				.order('created_at', { ascending: false })
				.limit(3),
			locals.supabase.from('site_settings').select('*').eq('singleton', true).maybeSingle()
		]);

	const profile = profileResult.data ?? profileFallback;
	const serviceClient = createServiceSupabase();
	const profileWithUrl = {
		...profile,
		avatarUrl:
			(await getSignedImageUrl(serviceClient, profile.avatar_path, 1200, 1200)) ?? profileFallback.avatarUrl
	};
	// The home page shows at most four projects per category; only sign the covers that are actually rendered.
	const perCategory = new Map<string, number>();
	const visibleProjects = (projectResult.data ?? []).filter((project) => {
		const category = Array.isArray(project.category) ? project.category[0] : project.category;
		const key = category?.slug ?? 'uncategorized';
		const used = perCategory.get(key) ?? 0;
		if (used >= 4) return false;
		perCategory.set(key, used + 1);
		return true;
	});
	const projects = await Promise.all(
		visibleProjects.map(async (project) => ({
			...project,
			category: Array.isArray(project.category) ? project.category[0] ?? null : project.category,
			coverUrl: await getSignedImageUrl(serviceClient, project.cover_path, 640, 500, project.cover_bucket)
		}))
	);
	const publications = await Promise.all(
		(publicationResult.data ?? []).map(async (publication) => ({
			...publication,
			coverUrl: await getSignedImageUrl(serviceClient, publication.cover_path, 640, 640)
		}))
	);
	const resources = await Promise.all(
		(resourceResult.data ?? []).map(async (resource) => ({
			...resource,
			category: Array.isArray(resource.category) ? resource.category[0] ?? null : resource.category,
			fileUrl: await getSignedAssetUrl(serviceClient, resource.file_path, resource.storage_bucket ?? 'portfolio-private', 300, true),
			coverUrl: await getSignedImageUrl(serviceClient, resource.cover_path, 640, 360)
		}))
	);

	return {
		socialLinks: resolveSocialLinks(profile.social_links),
		profile: profileWithUrl,
		categories: categoryResult.data ?? [],
		projects,
		publications,
		resources,
		site: siteResult.data,
		privacyReady: Boolean(siteResult.data?.privacy_policy_text?.trim()),
		siteUrl: PUBLIC_SITE_URL ?? url.origin,
		...contactFormState()
	};
};

export const actions: Actions = {
	contact: async ({ request, locals, getClientAddress, url }) => {
		const contentType = request.headers.get('content-type') ?? '';
		if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)\b/i.test(contentType)) {
			return fail(415, { error: 'The form could not be read. Reload the page and try again.' });
		}
		const contentLength = Number(request.headers.get('content-length') ?? 0);
		if (contentLength > 12_000) return fail(413, { error: 'The message exceeds the allowed size.' });

		let ip: string | null = null;
		try {
			ip = getClientAddress();
		} catch {
			// Without a trusted address header every visitor shares one bucket; set ADDRESS_HEADER behind a proxy.
		}
		if (ipLimiter.hit(ip ?? 'unknown')) {
			return fail(429, { error: 'You have sent several messages in a row. Please wait a few minutes and try again.' });
		}

		let formData: FormData;
		try {
			formData = await request.formData();
		} catch {
			return fail(400, { error: 'The form could not be read. Reload the page and try again.' });
		}
		const raw = Object.fromEntries(contactFields.map((field) => [field, formField(formData, field)]));

		// Bots fill every input, people never see this one: answer as if it worked, but store and send nothing.
		if (raw.company_website) return { success: true, confirmationSent: false };

		const parsed = contactSchema.safeParse(raw);
		if (!parsed.success) return fail(400, { error: genericContactError });
		const input = parsed.data;

		if (!PROTECTED_CONTENT_SECRET || Buffer.byteLength(PROTECTED_CONTENT_SECRET) < 32) {
			return fail(503, { error: 'The contact form is not available right now.' });
		}
		if (!verifyContactToken(input.form_token, PROTECTED_CONTENT_SECRET)) {
			return fail(400, { error: 'We could not verify the form. Reload the page, take a moment to review it, and send it again.' });
		}
		if (TURNSTILE_SECRET_KEY) {
			const human = await verifyTurnstile(input['cf-turnstile-response'], TURNSTILE_SECRET_KEY, ip);
			if (!human) return fail(403, { error: 'The verification check failed. Complete it again and send the message.' });
		}

		const clean = {
			name: cleanLine(input.name, 120),
			email: input.email.trim(),
			subject: cleanLine(input.subject, 180),
			message: cleanMessage(input.message),
			privacy_accepted: true as const
		};
		if (clean.name.length < 2 || clean.subject.length < 2 || clean.message.length < 10) {
			return fail(400, { error: genericContactError });
		}
		if (detectSpam(clean)) {
			return fail(422, { error: 'This message was blocked by the spam filter. Remove links and promotional wording, then try again.' });
		}
		if (emailLimiter.hit(clean.email.toLowerCase())) {
			return fail(429, { error: 'Several messages were sent from this email address recently. Please wait an hour before writing again.' });
		}
		if (duplicateLimiter.hit(messageFingerprint(clean.email, clean.message))) {
			return { success: true, confirmationSent: false };
		}

		if (!locals.supabase) {
			return fail(503, { error: 'The contact service is not available right now.' });
		}
		const { data: site } = await locals.supabase
			.from('site_settings')
			.select('privacy_policy_text')
			.eq('singleton', true)
			.maybeSingle();
		if (!site?.privacy_policy_text?.trim()) {
			return fail(503, { error: 'The form will be available once the privacy policy is published.' });
		}

		// The message is always stored first, so an SMTP outage never loses it.
		const { error } = await locals.supabase.from('contact_messages').insert(clean);
		if (error) {
			return fail(500, { error: 'The message could not be saved. Please try again later.' });
		}

		const recipient = CONTACT_TO_EMAIL;
		if (!recipient || !isMailConfigured()) return { success: true, confirmationSent: false };

		const mail = { ...clean, receivedAt: new Date() };
		const siteUrl = PUBLIC_SITE_URL ?? url.origin;
		const [, visitorSent] = await Promise.all([
			sendMail({ to: recipient, replyTo: clean.email, ...ownerNotificationMail(mail) }),
			sendMail({ to: clean.email, replyTo: recipient, ...visitorConfirmationMail(mail, siteUrl) })
		]);
		return { success: true, confirmationSent: visitorSent };
	}
};
