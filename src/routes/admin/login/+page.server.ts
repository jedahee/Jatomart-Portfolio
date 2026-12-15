import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const attempts = new Map<string, { count: number; resetAt: number }>();

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user?.app_metadata?.role === 'admin') throw redirect(303, '/admin');
	return {};
};

export const actions: Actions = {
	default: async ({ request, locals, getClientAddress }) => {
		const contentLength = Number(request.headers.get('content-length') ?? 0);
		if (contentLength > 2048) return fail(413, { error: 'The request exceeds the allowed size.' });
		const formData = await request.formData();
		const email = String(formData.get('email') ?? '').trim().toLowerCase();
		const password = String(formData.get('password') ?? '');
		if (!locals.supabase) return fail(503, { error: 'Supabase is not configured.' });
		if (email.length > 254 || password.length < 1 || password.length > 256) {
			return fail(400, { error: 'Enter your email and password.' });
		}
		let ip = 'unknown';
		try {
			ip = getClientAddress();
		} catch {
			// Configure trusted proxy headers before production.
		}
		const key = `${email}:${ip}`;
		const now = Date.now();
		for (const [attemptKey, entry] of attempts) if (entry.resetAt <= now) attempts.delete(attemptKey);
		const current = attempts.get(key);
		if (attempts.size > 10_000) attempts.clear();
		if (current && current.count >= 10) return fail(429, { error: 'Too many attempts. Wait 15 minutes before trying again.' });
		attempts.set(key, current && current.resetAt > now
			? { count: current.count + 1, resetAt: current.resetAt }
			: { count: 1, resetAt: now + 15 * 60 * 1000 });

		const { data, error } = await locals.supabase.auth.signInWithPassword({ email, password });
		if (error || !data.user) return fail(401, { error: 'Could not sign in. Check your credentials.' });
		if (data.user.app_metadata?.role !== 'admin') {
			await locals.supabase.auth.signOut();
			return fail(403, { error: 'This account does not have admin permissions.' });
		}

		throw redirect(303, '/admin');
	}
};
