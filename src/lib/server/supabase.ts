import { createServerClient, type SetAllCookies } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as privateEnv } from '$env/dynamic/private';
const { SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL } = privateEnv;
import type { Cookies } from '@sveltejs/kit';
import type { Database } from '#lib/database.types';

export function createRequestSupabase(cookies: Cookies): SupabaseClient<Database> | null {
	const url = SUPABASE_URL;
	const anonKey = SUPABASE_ANON_KEY;
	if (!url || !anonKey) return null;

	return createServerClient<Database>(url, anonKey, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (cookiesToSet: Parameters<SetAllCookies>[0]) => {
				for (const { name, value, options } of cookiesToSet) {
					cookies.set(name, value, { ...options, path: options?.path ?? '/' });
				}
			}
		}
	});
}

export function createServiceSupabase(): SupabaseClient<Database> | null {
	const url = SUPABASE_URL;
	const serviceRoleKey = SUPABASE_SERVICE_ROLE_KEY;
	if (!url || !serviceRoleKey) return null;

	return createClient<Database>(url, serviceRoleKey, {
		auth: { autoRefreshToken: false, persistSession: false },
		global: { headers: { 'X-Client-Info': 'jose-tomas-portfolio-server' } }
	});
}

export function requireServiceSupabase(): SupabaseClient<Database> {
	const client = createServiceSupabase();
	if (!client) throw new Error('Falta configurar SUPABASE_SERVICE_ROLE_KEY en el servidor.');
	return client;
}

export async function getSignedAssetUrl(
	client: SupabaseClient<Database> | null,
	path: string | null,
	bucket = 'portfolio-private',
	expiresIn = 300,
	download: boolean | string = false
): Promise<string | null> {
	if (!client || !path) return null;
	const downloadOption = typeof download === 'string' ? { download } : download ? { download: true } : undefined;
	const { data, error } = await client.storage
		.from(bucket)
		.createSignedUrl(path, expiresIn, downloadOption);
	if (error) return null;
	// Serve signed storage URLs through the app origin so the same build works behind
	// localhost, Docker, or an HTTPS tunnel. hooks.server.ts proxies /storage/v1/* to SUPABASE_URL.
	const signed = new URL(data.signedUrl);
	return signed.pathname + signed.search;
}

export function getSignedImageUrl(
	client: SupabaseClient<Database> | null,
	path: string | null,
	width: number,
	height: number,
	bucket = 'portfolio-private',
	expiresIn = 300
): Promise<string | null> {
	if (!path) return Promise.resolve(null);
	const match = path.match(/^(.*)-1200\.webp$/);
	if (!match) return getSignedAssetUrl(client, path, bucket, expiresIn);
	const requestedSize = Math.max(width, height);
	const targetWidth = requestedSize <= 640 ? 640 : requestedSize <= 1200 ? 1200 : 1920;
	return getSignedAssetUrl(client, `${match[1]}-${targetWidth}.webp`, bucket, expiresIn);
}
