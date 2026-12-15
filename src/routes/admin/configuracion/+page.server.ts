import { z } from 'zod';
import { fail } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/auth';
import { slugify } from '#lib/server/project-form';
import type { Actions, PageServerLoad } from './$types';

const uuidSchema = z.string().uuid();

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const [{ data: settings }, { data: categories }] = await Promise.all([
		supabase.from('site_settings').select('*').eq('singleton', true).maybeSingle(),
		supabase.from('categories').select('id,name,slug,content_type,is_active,sort_order').order('content_type').order('sort_order').order('name')
	]);
	return { settings, categories: categories ?? [] };
};

export const actions: Actions = {
	save_settings: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const siteTitle = String(formData.get('site_title') ?? '').trim().slice(0, 120);
		const siteDescription = String(formData.get('site_description') ?? '').trim().slice(0, 320);
		const privacyText = String(formData.get('privacy_policy_text') ?? '').trim().slice(0, 30_000);
		const legalText = String(formData.get('legal_notice_text') ?? '').trim().slice(0, 30_000);
		if (siteTitle.length < 2 || siteDescription.length < 20) {
			return fail(400, { section: 'settings', error: 'The SEO title and description must be completed.' });
		}
		const { error } = await supabase.from('site_settings').upsert({
			singleton: true,
			site_title: siteTitle,
			site_description: siteDescription,
			privacy_policy_text: privacyText,
			legal_notice_text: legalText
		}, { onConflict: 'singleton' });
		if (error) return fail(500, { section: 'settings', error: 'Could not save the settings.' });
		return { section: 'settings', success: 'Settings saved.' };
	},
	create_category: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const name = String(formData.get('name') ?? '').trim().slice(0, 60);
		const contentType = String(formData.get('content_type') ?? '');
		const slug = slugify(String(formData.get('slug') ?? '') || name).slice(0, 80);
		if (name.length < 2 || !slug || !['project', 'publication', 'resource'].includes(contentType)) {
			return fail(400, { section: 'categories', error: 'Enter a valid name and content type.' });
		}
		const { error } = await supabase.from('categories').insert({ name, slug, content_type: contentType, is_active: true, sort_order: 0 });
		if (error) return fail(error.code === '23505' ? 409 : 500, { section: 'categories', error: error.code === '23505' ? 'A category with that slug already exists for this type.' : 'Could not create the category.' });
		return { section: 'categories', success: 'Category created.' };
	},
	update_category: async (event) => {
		const { supabase } = requireAdmin(event);
		const formData = await event.request.formData();
		const id = String(formData.get('id') ?? '');
		const name = String(formData.get('name') ?? '').trim().slice(0, 60);
		const slug = slugify(String(formData.get('slug') ?? '')).slice(0, 80);
		if (!uuidSchema.safeParse(id).success || name.length < 2 || !slug) {
			return fail(400, { section: 'categories', error: 'Check the category name and URL.' });
		}
		const { error } = await supabase.from('categories').update({
			name,
			slug,
			is_active: formData.get('is_active') === 'on'
		}).eq('id', id);
		if (error) return fail(error.code === '23505' ? 409 : 500, { section: 'categories', error: error.code === '23505' ? 'That slug is already in use.' : 'Could not update the category.' });
		return { section: 'categories', success: 'Category updated.' };
	}
};
