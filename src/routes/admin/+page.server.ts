import { requireAdmin } from '#lib/server/auth';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const [published, drafts, posts, resources, privateProjects, recent, inbox] = await Promise.all([
		supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'published'),
		supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
		supabase.from('publications').select('id', { count: 'exact', head: true }),
		supabase.from('resources').select('id', { count: 'exact', head: true }),
		supabase.from('projects').select('id', { count: 'exact', head: true }).neq('visibility', 'public'),
		supabase
			.from('projects')
			.select('id,title,slug,status,updated_at,visibility')
			.order('updated_at', { ascending: false })
			.limit(5),
		supabase
			.from('contact_messages')
			.select('id,name,subject,created_at,read_at')
			.order('created_at', { ascending: false })
			.limit(4)
	]);

	return {
		stats: {
			publishedProjects: published.count ?? 0,
			draftProjects: drafts.count ?? 0,
			publications: posts.count ?? 0,
			resources: resources.count ?? 0,
			privateProjects: privateProjects.count ?? 0
		},
		recentProjects: recent.data ?? [],
		recentMessages: inbox.data ?? []
	};
};
