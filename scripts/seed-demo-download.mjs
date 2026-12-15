import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';

function parseEnvFile(source) {
	const values = {};
	for (const line of source.split(/\r?\n/)) {
		const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
		if (!match || match[1].startsWith('#')) continue;
		values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
	}
	return values;
}

const fileEnv = parseEnvFile(await readFile(new URL('../.env', import.meta.url), 'utf8').catch(() => ''));
const config = { ...fileEnv, ...process.env };
const serviceKey = config.SUPABASE_SERVICE_ROLE_KEY;
const supabaseUrl = config.SUPABASE_URL;

if (!serviceKey || !supabaseUrl) {
	console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Configure them in .env.');
	process.exit(1);
}

const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
if (!localHosts.has(new URL(supabaseUrl).hostname)) {
	console.error('This script only uploads demo downloads to local Supabase.');
	process.exit(1);
}

const bucket = 'portfolio-private';
const title = 'Test download — sample PDF';
const fileName = 'jatomart-test-download.pdf';
const file = await readFile(new URL('../supabase/seed-assets/downloads/' + fileName, import.meta.url));

const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

const { data: resource, error: lookupError } = await supabase
	.from('resources')
	.select('id,file_path')
	.eq('title', title)
	.maybeSingle();
if (lookupError || !resource) {
	console.warn(`Skipped "${title}": resource not found. Run npm run db:reset first.`);
	process.exit(0);
}

const path = `resources/${resource.id}/${randomUUID()}.pdf`;
const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
	contentType: 'application/pdf',
	cacheControl: '3600',
	upsert: false
});
if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

const { error: updateError } = await supabase
	.from('resources')
	.update({ file_path: path, file_name: fileName, mime_type: 'application/pdf', file_size: file.length, storage_bucket: bucket, status: 'published' })
	.eq('id', resource.id);
if (updateError) throw new Error(`Could not publish "${title}": ${updateError.message}`);

if (resource.file_path) await supabase.storage.from(bucket).remove([resource.file_path]);
console.log(`Published "${title}"`);
