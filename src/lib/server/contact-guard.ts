import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const tokenMinAgeMs = 3_000;
const tokenMaxAgeMs = 2 * 60 * 60 * 1000;
const maxUrlsInMessage = 2;

type Bucket = { count: number; resetAt: number };

export function createRateLimiter(limit: number, windowMs: number, maxKeys = 10_000) {
	const buckets = new Map<string, Bucket>();
	return {
		/** Registers a hit and returns true once the key has exceeded `limit` inside the window. */
		hit(key: string, now = Date.now()): boolean {
			for (const [bucketKey, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(bucketKey);
			const current = buckets.get(key);
			if (!current) {
				if (buckets.size >= maxKeys) buckets.delete(buckets.keys().next().value as string);
				buckets.set(key, { count: 1, resetAt: now + windowMs });
				return limit < 1;
			}
			current.count += 1;
			return current.count > limit;
		}
	};
}

function sign(secret: string, payload: string): string {
	return createHmac('sha256', secret).update(`contact-form:${payload}`).digest('base64url');
}

/** Token embedded in the form when the page is rendered; proves the form was served by the site and gives it time to be filled in. */
export function createContactToken(secret: string, now = Date.now()): string {
	const issuedAt = String(now);
	return `${issuedAt}.${sign(secret, issuedAt)}`;
}

export function verifyContactToken(token: string, secret: string, now = Date.now()): boolean {
	const parts = token.split('.');
	if (parts.length !== 2) return false;
	const [issuedAt, signature] = parts;
	if (!/^\d{13}$/.test(issuedAt) || signature.length > 64) return false;
	const expected = Buffer.from(sign(secret, issuedAt));
	const received = Buffer.from(signature);
	if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false;
	const age = now - Number(issuedAt);
	return age >= tokenMinAgeMs && age <= tokenMaxAgeMs;
}

const spamTerms = [
	/\bcasino\b/i,
	/\bbitcoin\s+(profit|investment|trading)\b/i,
	/\bcrypto\s+(profit|investment|signal)s?\b/i,
	/\bviagra\b|\bcialis\b/i,
	/\bpayday\s+loans?\b/i,
	/\bguest\s+posts?\b/i,
	/\bbacklinks?\b/i,
	/\bseo\s+(services?|packages?|experts?)\b/i,
	/\bcheap\s+(rolex|replica)/i,
	/\bmake\s+money\s+(fast|online|from home)\b/i,
	/\bwork\s+from\s+home\b/i
];

const urlTest = /(?:https?:\/\/|www\.)\S+/i;
const urlCount = /(?:https?:\/\/|www\.)\S+/gi;

/** Returns the reason a message looks automated or promotional, or null when it looks like a normal enquiry. */
export function detectSpam(fields: { name: string; subject: string; message: string }): string | null {
	if (urlTest.test(fields.name) || urlTest.test(fields.subject)) return 'link-in-header';
	const urls = fields.message.match(urlCount) ?? [];
	if (urls.length > maxUrlsInMessage) return 'too-many-links';
	const text = `${fields.name} ${fields.subject} ${fields.message}`;
	if (spamTerms.some((term) => term.test(text))) return 'spam-terms';
	if (/(.)\1{11,}/.test(text)) return 'repeated-characters';
	const letters = fields.message.replace(/[^a-zA-Z]/g, '');
	if (letters.length >= 40 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.7) return 'shouting';
	return null;
}

/** Stable fingerprint used to recognise the same message being sent twice. */
export function messageFingerprint(email: string, message: string): string {
	return createHash('sha256').update(`${email.toLowerCase()}\n${message.trim().toLowerCase()}`).digest('hex');
}

export function cleanLine(value: string, maxLength: number): string {
	return value
		.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, maxLength);
}

export function cleanMessage(value: string): string {
	return value
		.replace(/\r\n?/g, '\n')
		.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
		.replace(/\n{4,}/g, '\n\n\n')
		.trim();
}

const turnstileVerifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Server-side check of a Cloudflare Turnstile widget response. Returns false on any network or protocol error. */
export async function verifyTurnstile(
	response: string,
	secret: string,
	remoteIp: string | null,
	fetchFn: typeof fetch = fetch
): Promise<boolean> {
	if (!response || response.length > 2048) return false;
	const body = new URLSearchParams({ secret, response });
	if (remoteIp) body.set('remoteip', remoteIp);
	try {
		const result = await fetchFn(turnstileVerifyUrl, {
			method: 'POST',
			body,
			signal: AbortSignal.timeout(6_000)
		});
		if (!result.ok) return false;
		const data = (await result.json()) as { success?: unknown };
		return data.success === true;
	} catch {
		return false;
	}
}
