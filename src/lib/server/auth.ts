import { redirect, type RequestEvent } from '@sveltejs/kit';

export function requireAdmin(event: RequestEvent) {
	if (!event.locals.user || event.locals.user.app_metadata?.role !== 'admin') {
		throw redirect(303, '/admin/login');
	}
	if (!event.locals.supabase) {
		throw new Error('Supabase is not configured.');
	}
	return { user: event.locals.user, supabase: event.locals.supabase };
}
