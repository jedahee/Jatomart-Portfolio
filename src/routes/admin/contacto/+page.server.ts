import { z } from 'zod';
import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { isMailConfigured } from '#lib/server/mailer';
import type { Actions, PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const { data } = await supabase
		.from('contact_messages')
		.select('id,name,email,subject,message,privacy_accepted,created_at,read_at')
		.order('created_at', { ascending: false })
		.limit(100);
	return { messages: data ?? [], emailEnabled: isMailConfigured() };
};

export const actions: Actions = {
	read: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		if (!uuidSchema.safeParse(id).success) return fail(400, { error: 'The message is not valid.' });
		const readAt = formData.get('read') === 'true' ? new Date().toISOString() : null;
		const { error } = await supabase.from('contact_messages').update({ read_at: readAt }).eq('id', id);
		if (error) return fail(500, { error: 'Could not update the message.' });
		return { updated: true };
	},
	delete: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		if (!uuidSchema.safeParse(id).success) return fail(400, { error: 'The message is not valid.' });
		const { error } = await supabase.from('contact_messages').delete().eq('id', id);
		if (error) return fail(500, { error: 'Could not delete the message.' });
		return { deleted: true };
	}
};
