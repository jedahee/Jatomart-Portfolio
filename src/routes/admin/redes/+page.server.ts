import { z } from 'zod';
import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { maxSocialLinks, normalizeSocialUrl } from '#lib/server/social-links';
import { invalidFieldNames } from '#lib/server/project-form';
import { platformFor, resolveSocialLinks, socialPlatforms, type SocialLink } from '#lib/social-links';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '#lib/database.types';
import type { Actions, PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();
const addSchema = z.object({
	platform: z.string().refine((key) => socialPlatforms.some((platform) => platform.key === key), 'Choose a platform.'),
	label: z.string().trim().max(60).default(''),
	url: z.string().trim().min(1).max(300)
});
const removeSchema = z.string().min(1).max(80);

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const [{ data: profile }, { data }] = await Promise.all([
		supabase.from('profiles').select('id,social_links').limit(1).maybeSingle(),
		supabase
			.from('publications')
			.select('id,title,platform,platform_label,status,featured,source_url')
			.order('updated_at', { ascending: false })
			.limit(60)
	]);
	return {
		profileId: profile?.id ?? null,
		links: resolveSocialLinks(profile?.social_links),
		publications: data ?? []
	};
};

async function saveLinks(supabase: SupabaseClient<Database>, links: SocialLink[]) {
	const { data: profile } = await supabase.from('profiles').select('id').limit(1).maybeSingle();
	if (!profile) return fail(500, { error: 'The profile record was not found.' });
	const { error } = await supabase.from('profiles').update({ social_links: links }).eq('id', profile.id);
	if (error) return fail(500, { error: 'Could not save the social links.' });
	return null;
}

export const actions: Actions = {
	add: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const parsed = addSchema.safeParse({
			platform: formData.get('platform'),
			label: formData.get('label') ?? '',
			url: formData.get('url')
		});
		if (!parsed.success) return fail(400, { error: parsed.error.issues[0]?.message ?? 'Check the link details.', invalid: invalidFieldNames(parsed.error) });

		const platform = platformFor(parsed.data.platform);
		const label = parsed.data.label || (platform.key === 'other' ? '' : platform.label);
		if (!label) return fail(400, { error: 'Add a name for this link.', invalid: ['label'] });

		const url = normalizeSocialUrl(parsed.data.url, platform.key);
		if (!url) {
			const example = platform.hosts.length ? `e.g. ${platform.hosts[0]}/yourname` : 'Use a full https link.';
			return fail(400, { error: `Enter a valid ${platform.label} link. ${example}`, invalid: ['url'] });
		}

		const { data: profile } = await supabase.from('profiles').select('social_links').limit(1).maybeSingle();
		const current = resolveSocialLinks(profile?.social_links);
		if (current.some((link) => link.url === url)) return fail(400, { error: 'That link is already in the list.', invalid: ['url'] });
		if (current.length >= maxSocialLinks) return fail(400, { error: `You can add up to ${maxSocialLinks} links.` });

		const failure = await saveLinks(supabase, [...current, { id: crypto.randomUUID(), platform: platform.key, label, url }]);
		if (failure) return failure;
		return { added: true };
	},
	remove: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = removeSchema.safeParse(String(formData.get('id') ?? ''));
		if (!id.success) return fail(400, { error: 'The link is not valid.' });
		const { data: profile } = await supabase.from('profiles').select('social_links').limit(1).maybeSingle();
		const current = resolveSocialLinks(profile?.social_links);
		if (!current.some((link) => link.id === id.data)) return fail(404, { error: 'Link not found.' });
		const failure = await saveLinks(supabase, current.filter((link) => link.id !== id.data));
		if (failure) return failure;
		return { removed: true };
	},
	toggle: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		if (!uuidSchema.safeParse(id).success) return fail(400, { error: 'The post is not valid.' });
		const { data: publication } = await supabase
			.from('publications')
			.select('featured,status')
			.eq('id', id)
			.maybeSingle();
		if (!publication) return fail(404, { error: 'Post not found.' });
		if (publication.status !== 'published' && !publication.featured) {
			return fail(400, { error: 'Publish the entry before featuring it.' });
		}
		const { error } = await supabase
			.from('publications')
			.update({ featured: !publication.featured })
			.eq('id', id);
		if (error) return fail(500, { error: 'Could not update the featured content.' });
		return { updated: true };
	}
};
