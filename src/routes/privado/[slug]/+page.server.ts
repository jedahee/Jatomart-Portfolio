// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as privateEnv } from '$env/dynamic/private';
const { PROTECTED_CONTENT_SECRET } = privateEnv;
import { error, fail, redirect } from '@sveltejs/kit';
import { createServiceSupabase, getSignedAssetUrl, getSignedImageUrl } from '#lib/server/supabase';
import { sanitizeRichText } from '#lib/server/rich-text';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import {
	createProjectAccessToken,
	projectAccessCookieName,
	projectAccessDuration,
	verifyProjectAccessToken,
	verifyProjectPassword
} from '#lib/server/protected-content';
import type { Actions, PageServerLoad } from './$types';

const attempts = new Map<string, { count: number; until: number }>();
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const dummyHash = '$scrypt$YWJjZGVmZ2hpamtsbW5vcA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

function isLimited(key: string) {
	const now = Date.now();
	for (const [ip, entry] of attempts) if (entry.until <= now) attempts.delete(ip);
	const current = attempts.get(key);
	if (!current || current.until <= now) {
		attempts.set(key, { count: 1, until: now + 15 * 60 * 1000 });
		return false;
	}
	current.count += 1;
	return current.count > 5;
}

export const load: PageServerLoad = async ({ params, cookies, setHeaders }) => {
	setHeaders({ 'Cache-Control': 'private, no-store, max-age=0', 'X-Robots-Tag': 'noindex, nofollow, noarchive' });
	const slug = params.slug ?? '';
	if (!slugPattern.test(slug) || slug.length > 100) throw error(404, 'Content not found.');
	if (!PROTECTED_CONTENT_SECRET || Buffer.byteLength(PROTECTED_CONTENT_SECRET) < 32) {
		throw error(503, 'Private access is not configured.');
	}
	const service = createServiceSupabase();
	if (!service) throw error(503, 'The private service is not available.');

	const { data: project } = await service
		.from('projects')
		.select('id,slug,status,visibility,access_version')
		.eq('slug', slug)
		.eq('status', 'published')
		.eq('visibility', 'protected')
		.maybeSingle();
	if (!project) throw error(404, 'Content not found.');

	const token = cookies.get(projectAccessCookieName(project.id));
	if (!verifyProjectAccessToken(token, project.id, project.access_version)) {
		return { authorized: false, project: null, coverUrl: null, gallery: [] };
	}

	const [{ data: fullProject }, { data: assets }] = await Promise.all([
		service
			.from('projects')
			.select('id,title,slug,excerpt,body,tools,external_url,video_url,cover_path,cover_alt,cover_bucket,access_version')
			.eq('id', project.id)
			.maybeSingle(),
		service
			.from('project_assets')
			.select('id,storage_bucket,storage_path,alt_text,caption,sort_order')
			.eq('project_id', project.id)
			.order('sort_order')
	]);
	if (!fullProject) throw error(404, 'Content not found.');
	const [coverUrl, gallery] = await Promise.all([
		getSignedImageUrl(service, fullProject.cover_path, 1600, 1200, fullProject.cover_bucket, 300),
		Promise.all(
			(assets ?? []).map(async (asset, position) => ({
				...asset,
				signedUrl: await getSignedImageUrl(service, asset.storage_path, 1200, 900, asset.storage_bucket, 300),
				fullUrl: await getSignedImageUrl(service, asset.storage_path, 1920, 1440, asset.storage_bucket, 300),
				downloadUrl: await getSignedAssetUrl(service, /-1200\.webp$/.test(asset.storage_path) ? asset.storage_path.replace(/-1200\.webp$/, '-1920.webp') : asset.storage_path, asset.storage_bucket, 300, `${fullProject.slug}-${position + 1}.webp`)
			}))
		)
	]);
	const bodyHtml = sanitizeRichText(fullProject.body ?? '', PUBLIC_SITE_URL ?? '');
	return { authorized: true, project: fullProject, bodyHtml, coverUrl, gallery };
};

export const actions: Actions = {
	default: async ({ request, params, cookies, getClientAddress, url }) => {
		const slug = params.slug ?? '';
		if (!slugPattern.test(slug) || slug.length > 100) return fail(404, { error: 'Project not found.' });
		const contentLength = Number(request.headers.get('content-length') ?? 0);
		if (contentLength > 2048) return fail(413, { error: 'The request exceeds the allowed size.' });
		let ip = 'unknown';
		try {
			ip = getClientAddress();
		} catch {
			// Configure TRUSTED_PROXIES in production behind a proxy.
		}
		if (isLimited(ip)) return fail(429, { error: 'Too many attempts. Please try again in a few minutes.' });

		const formData = await request.formData();
		const password = String(formData.get('password') ?? '');
		if (!password || password.length > 256) return fail(400, { error: 'Enter the access password.' });
		const service = createServiceSupabase();
		if (!service || !PROTECTED_CONTENT_SECRET) return fail(503, { error: 'Private access is not configured.' });

		const { data: project } = await service
			.from('projects')
			.select('id,slug,access_version')
			.eq('slug', slug)
			.eq('status', 'published')
			.eq('visibility', 'protected')
			.maybeSingle();
		const { data: access } = project
			? await service.from('project_access').select('password_hash').eq('project_id', project.id).maybeSingle()
			: { data: null };
		const passwordMatches = await verifyProjectPassword(password, access?.password_hash ?? dummyHash);
		if (!project || !access || !passwordMatches) {
			return fail(401, { error: 'Access could not be validated. Please check the password.' });
		}

		const token = createProjectAccessToken(project.id, project.access_version);
		cookies.set(projectAccessCookieName(project.id), token, {
			httpOnly: true,
			sameSite: 'strict',
			secure: url.protocol === 'https:',
			path: `/privado/${project.slug}`,
			maxAge: projectAccessDuration
		});
		throw redirect(303, `/privado/${project.slug}`);
	}
};
