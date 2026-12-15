import { z } from 'zod';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as publicEnv } from '$env/dynamic/public';
const { PUBLIC_SITE_URL } = publicEnv;
import { fail, type Actions } from '@sveltejs/kit';

const attempts = new Map<string, { count: number; resetAt: number }>();
const emailSchema = z.email().max(254);

export const actions: Actions = {
	default: async ({ request, locals, url, getClientAddress }) => {
		const contentLength = Number(request.headers.get('content-length') ?? 0);
		if (contentLength > 2048) return fail(413, { error: 'The request exceeds the allowed size.' });
		const formData = await request.formData();
		const email = String(formData.get('email') ?? '').trim().toLowerCase();
		if (!emailSchema.safeParse(email).success) return fail(400, { error: 'Enter a valid email address.' });
		let ip = 'unknown';
		try {
			ip = getClientAddress();
		} catch {
			// The proxy must be trusted to use the real IP.
		}
		const now = Date.now();
		for (const [key, value] of attempts) if (value.resetAt <= now) attempts.delete(key);
		const current = attempts.get(ip);
		if (attempts.size > 10_000) attempts.clear();
		if (current && current.resetAt > now && current.count >= 5) {
			return { success: true };
		}
		attempts.set(ip, current && current.resetAt > now
			? { count: current.count + 1, resetAt: current.resetAt }
			: { count: 1, resetAt: now + 15 * 60 * 1000 });

		if (locals.supabase) {
			const origin = PUBLIC_SITE_URL ?? url.origin;
			await locals.supabase.auth.resetPasswordForEmail(email, {
				redirectTo: `${origin}/admin/callback?next=${encodeURIComponent('/admin/restablecer')}`
			});
		}
		// Do not reveal whether an account exists: prevents admin enumeration.
		return { success: true };
	}
};
