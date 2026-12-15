import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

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

const url = new URL(supabaseUrl);
const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
if (!localHosts.has(url.hostname) && !process.argv.includes('--allow-remote')) {
	console.error('For safety, this script only creates admins on local Supabase.');
	console.error('Do not use production keys. A remote environment requires an explicit --allow-remote flag.');
	process.exit(1);
}

const emailArgument = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
const rl = createInterface({ input: stdin, output: stdout });
const email = (emailArgument || (await rl.question('Admin email: '))).trim().toLowerCase();
rl.close();

if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
	console.error('The email format is not valid.');
	process.exit(1);
}

const password = randomBytes(32).toString('base64url');
const response = await fetch(new URL('/auth/v1/admin/users', supabaseUrl), {
	method: 'POST',
	headers: {
		apikey: serviceKey,
		Authorization: `Bearer ${serviceKey}`,
		'Content-Type': 'application/json'
	},
	body: JSON.stringify({
		email,
		password,
		email_confirm: true,
		app_metadata: { role: 'admin' }
	}),
	signal: AbortSignal.timeout(10_000)
});

const result = await response.json().catch(() => ({}));
if (!response.ok) {
	console.error(`Could not create the admin (${response.status}): ${result.msg ?? result.message ?? result.error ?? 'unknown error'}`);
	process.exit(1);
}

console.log('\nAdmin created. Save this password now; it is not shown again:\n');
console.log(`Email: ${email}`);
console.log(`Password: ${password}`);
console.log('\nThe account has the private “admin” role. Do not enable public sign-up.');
