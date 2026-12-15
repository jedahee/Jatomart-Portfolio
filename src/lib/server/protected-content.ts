import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as privateEnv } from '$env/dynamic/private';
const { PROTECTED_CONTENT_SECRET } = privateEnv;

const scrypt = promisify(scryptCallback);
const ACCESS_COOKIE_PREFIX = 'jt_project_access_';
const ACCESS_DURATION_SECONDS = 60 * 60 * 24;

export async function hashProjectPassword(password: string): Promise<string> {
	const salt = randomBytes(16);
	const key = (await scrypt(password, salt, 64)) as Buffer;
	return `$scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export async function verifyProjectPassword(password: string, stored: string): Promise<boolean> {
	const [scheme, algorithm, saltValue, keyValue] = stored.split('$');
	if (scheme !== '' || algorithm !== 'scrypt' || !saltValue || !keyValue) return false;
	try {
		const expected = Buffer.from(keyValue, 'base64url');
		if (expected.length !== 64) return false;
		const actual = (await scrypt(password, Buffer.from(saltValue, 'base64url'), 64)) as Buffer;
		return timingSafeEqual(actual, expected);
	} catch {
		return false;
	}
}

function signingSecret(): string {
	const secret = PROTECTED_CONTENT_SECRET;
	if (!secret || Buffer.byteLength(secret) < 32) {
		throw new Error('PROTECTED_CONTENT_SECRET must be at least 32 bytes.');
	}
	return secret;
}

function signPayload(payload: string): string {
	return createHmac('sha256', signingSecret()).update(payload).digest('base64url');
}

export function projectAccessCookieName(projectId: string): string {
	return `${ACCESS_COOKIE_PREFIX}${projectId}`;
}

export function createProjectAccessToken(projectId: string, accessVersion: number): string {
	const payload = Buffer.from(
		JSON.stringify({
			projectId,
			accessVersion,
			expiresAt: Math.floor(Date.now() / 1000) + ACCESS_DURATION_SECONDS
		})
	).toString('base64url');
	return `${payload}.${signPayload(payload)}`;
}

export function verifyProjectAccessToken(
	token: string | undefined,
	projectId: string,
	accessVersion: number
): boolean {
	if (!token || token.length > 1024) return false;
	const [payload, signature] = token.split('.');
	if (!payload || !signature) return false;
	try {
		const expected = Buffer.from(signPayload(payload), 'base64url');
		const provided = Buffer.from(signature, 'base64url');
		if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return false;
		const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
			projectId?: string;
			accessVersion?: number;
			expiresAt?: number;
		};
		return (
			claims.projectId === projectId &&
			claims.accessVersion === accessVersion &&
			typeof claims.expiresAt === 'number' &&
			claims.expiresAt > Math.floor(Date.now() / 1000)
		);
	} catch {
		return false;
	}
}

export const projectAccessDuration = ACCESS_DURATION_SECONDS;
