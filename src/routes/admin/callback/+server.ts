import { error, redirect, type RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ url, locals }) => {
	const code = url.searchParams.get('code');
	const requestedNext = url.searchParams.get('next') ?? '/admin';
	const next = requestedNext.startsWith('/admin/') && !requestedNext.startsWith('//')
		? requestedNext
		: '/admin';
	if (!code || !locals.supabase) throw error(400, 'Could not validate the recovery link.');
	const { error: exchangeError } = await locals.supabase.auth.exchangeCodeForSession(code);
	if (exchangeError) throw error(400, 'The link has expired or was already used.');
	throw redirect(303, next);
};
