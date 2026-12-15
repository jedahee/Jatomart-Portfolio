import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { uploadPrivateImage, removePrivateFiles } from '#lib/server/uploads';
import { coverProblem } from '#lib/server/image-fields';
import { createServiceSupabase, getSignedImageUrl } from '#lib/server/supabase';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const { data } = await supabase.from('profiles').select('*').limit(1).maybeSingle();
	if (!data) return { profile: null, avatarUrl: null };
	return {
		profile: data,
		avatarUrl: await getSignedImageUrl(createServiceSupabase(), data.avatar_path, 400, 400)
	};
};

export const actions: Actions = {
	default: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const fullName = String(formData.get('full_name') ?? '').trim().slice(0, 150);
		const role = String(formData.get('role') ?? '').trim().slice(0, 120);
		const bio = String(formData.get('bio') ?? '').trim().slice(0, 5000);
		const journey = String(formData.get('journey') ?? '').trim().slice(0, 5000);
		const specialties = String(formData.get('specialties') ?? '').split(/\r?\n|,/).map((value) => value.trim().slice(0, 100)).filter(Boolean).slice(0, 40);
		const tools = String(formData.get('tools') ?? '').split(/\r?\n|,/).map((value) => value.trim().slice(0, 100)).filter(Boolean).slice(0, 40);
		const avatarAlt = String(formData.get('avatar_alt') ?? '').trim().slice(0, 300);
		const selected = formData.get('avatar');
		const avatarFile = selected instanceof File && selected.size > 0 ? selected : null;
		if (fullName.length < 2) return fail(400, { error: 'Enter your full name.', invalid: ['full_name'] });
		if (role.length < 2) return fail(400, { error: 'Enter your role or specialty.', invalid: ['role'] });
		const avatarIssue = coverProblem(avatarFile, avatarAlt, { file: 'avatar', alt: 'avatar_alt', label: 'The profile image' });
		if (avatarIssue) return fail(400, avatarIssue);
		const { data: profile } = await supabase.from('profiles').select('id,avatar_path').limit(1).maybeSingle();
		if (!profile) return fail(500, { error: 'The initial profile record was not found.' });
		let avatarPath = profile.avatar_path;
		if (avatarFile) {
			const uploaded = await uploadPrivateImage(supabase, avatarFile, 'profile');
			if ('error' in uploaded) return fail(400, { error: uploaded.error });
			avatarPath = uploaded.path;
		}
		const { error } = await supabase.from('profiles').update({
			full_name: fullName,
			role,
			bio,
			journey,
			specialties: [...new Set(specialties)],
			tools: [...new Set(tools)],
			avatar_path: avatarPath,
			avatar_alt: avatarFile ? avatarAlt : (avatarAlt || undefined)
		}).eq('id', profile.id);
		if (error) {
			if (avatarFile && avatarPath) await removePrivateFiles(supabase, [avatarPath]);
			return fail(500, { error: 'Could not save the profile.' });
		}
		if (avatarFile && profile.avatar_path) await removePrivateFiles(supabase, [profile.avatar_path]);
		return { success: true };
	}
};
