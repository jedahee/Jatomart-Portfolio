import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async (event) => {
		const { supabase, user } = requireAdmin(event);
		const formData = await event.request.formData();
		const password = String(formData.get('password') ?? '');
		const confirmation = String(formData.get('confirmation') ?? '');
		if (password.length < 12 || password.length > 256) {
			return fail(400, { error: 'The new password must be between 12 and 256 characters.' });
		}
		if (password !== confirmation) return fail(400, { error: 'The passwords do not match.' });
		const { error } = await supabase.auth.updateUser({ password });
		if (error) return fail(400, { error: 'Could not update the password. Request a new link.' });
		await supabase.auth.signOut();
		return { success: true, email: user.email };
	}
};
