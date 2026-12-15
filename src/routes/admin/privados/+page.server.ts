import { requireAdmin } from '#lib/server/auth';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { supabase } = requireAdmin(event);
	const { data } = await supabase
		.from('projects')
		.select('id,title,slug,status,visibility,updated_at,cover_path,cover_alt')
		.neq('visibility', 'public')
		.order('updated_at', { ascending: false })
		.limit(100);
	return { projects: data ?? [] };
};
