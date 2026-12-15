import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, url }) => {
	if (url.pathname === '/admin/login' || url.pathname === '/admin/recuperar') {
		if (locals.user?.app_metadata?.role === 'admin') throw redirect(303, '/admin');
		return { isAdmin: false, userName: null };
	}

	if (!locals.user || locals.user.app_metadata?.role !== 'admin') {
		throw redirect(303, '/admin/login');
	}

	return {
		isAdmin: true,
		userName: locals.user.user_metadata?.full_name ?? locals.user.email ?? 'Administrator'
	};
};
