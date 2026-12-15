import { describe, expect, it } from 'vitest';
import {
	cleanLine,
	cleanMessage,
	createContactToken,
	createRateLimiter,
	detectSpam,
	messageFingerprint,
	verifyContactToken,
	verifyTurnstile
} from './contact-guard';

const secret = 'local-test-secret-that-is-long-enough-123456789';
const now = 1_800_000_000_000;

describe('contact form token', () => {
	it('accepts a token once the minimum fill-in time has passed', () => {
		const token = createContactToken(secret, now);
		expect(verifyContactToken(token, secret, now + 5_000)).toBe(true);
	});

	it('rejects submissions that arrive too fast, which is typical of bots', () => {
		const token = createContactToken(secret, now);
		expect(verifyContactToken(token, secret, now + 500)).toBe(false);
	});

	it('rejects expired tokens', () => {
		const token = createContactToken(secret, now);
		expect(verifyContactToken(token, secret, now + 3 * 60 * 60 * 1000)).toBe(false);
	});

	it('rejects tampered, foreign or malformed tokens', () => {
		const token = createContactToken(secret, now);
		const [issuedAt, signature] = token.split('.');
		expect(verifyContactToken(`${Number(issuedAt) - 60_000}.${signature}`, secret, now + 5_000)).toBe(false);
		expect(verifyContactToken(token, 'another-secret-value-that-is-also-long-enough', now + 5_000)).toBe(false);
		expect(verifyContactToken('', secret, now + 5_000)).toBe(false);
		expect(verifyContactToken('a.b.c', secret, now + 5_000)).toBe(false);
		expect(verifyContactToken(`${issuedAt}.${'x'.repeat(200)}`, secret, now + 5_000)).toBe(false);
	});
});

describe('rate limiter', () => {
	it('limits keys after the allowed number of hits inside the window', () => {
		const limiter = createRateLimiter(2, 60_000);
		expect(limiter.hit('1.2.3.4', now)).toBe(false);
		expect(limiter.hit('1.2.3.4', now)).toBe(false);
		expect(limiter.hit('1.2.3.4', now)).toBe(true);
		expect(limiter.hit('5.6.7.8', now)).toBe(false);
	});

	it('resets after the window expires', () => {
		const limiter = createRateLimiter(1, 60_000);
		expect(limiter.hit('key', now)).toBe(false);
		expect(limiter.hit('key', now)).toBe(true);
		expect(limiter.hit('key', now + 60_001)).toBe(false);
	});
});

describe('spam heuristics', () => {
	const base = {
		name: 'Ana Lopez',
		subject: 'Rigging for a character',
		message: 'Hi, I would like to know if you are available for a short rig project next month.'
	};

	it('lets a normal enquiry through', () => {
		expect(detectSpam(base)).toBeNull();
	});

	it('flags links in the name or subject', () => {
		expect(detectSpam({ ...base, name: 'Visit https://spam.example' })).toBe('link-in-header');
		expect(detectSpam({ ...base, subject: 'www.spam.example offer' })).toBe('link-in-header');
	});

	it('flags messages with more than two links', () => {
		const message = `${base.message} https://a.example https://b.example https://c.example`;
		expect(detectSpam({ ...base, message })).toBe('too-many-links');
	});

	it('allows up to two links, such as a portfolio and a reference', () => {
		const message = `${base.message} https://a.example https://b.example`;
		expect(detectSpam({ ...base, message })).toBeNull();
	});

	it('flags common promotional spam terms', () => {
		expect(detectSpam({ ...base, message: 'Get cheap backlinks for your site today, very good price.' })).toBe('spam-terms');
	});

	it('flags repeated characters and shouting', () => {
		expect(detectSpam({ ...base, message: 'Hiiiiiiiiiiiiiiiii, can you help me with a rig please?' })).toBe('repeated-characters');
		expect(detectSpam({ ...base, message: 'I NEED THIS PROJECT FINISHED BY FRIDAY, PLEASE CALL ME BACK NOW' })).toBe('shouting');
	});
});

describe('input cleaning', () => {
	it('removes control and bidi characters from single-line fields', () => {
		expect(cleanLine('Ana\r\nBcc: x@example.com\u202e', 120)).toBe('Ana Bcc: x@example.com');
	});

	it('keeps line breaks in the message but drops control characters', () => {
		expect(cleanMessage('Line one\r\nLine two\u0000\u0007')).toBe('Line one\nLine two');
	});

	it('fingerprints the same email and message regardless of case and surrounding spaces', () => {
		expect(messageFingerprint('Ana@Example.com', '  Hello there  ')).toBe(messageFingerprint('ana@example.com', 'hello there'));
	});
});

describe('turnstile verification', () => {
	it('accepts only a successful siteverify response', async () => {
		const ok = (async () => new Response(JSON.stringify({ success: true }), { status: 200 })) as typeof fetch;
		const fail = (async () => new Response(JSON.stringify({ success: false }), { status: 200 })) as typeof fetch;
		expect(await verifyTurnstile('token', secret, '1.2.3.4', ok)).toBe(true);
		expect(await verifyTurnstile('token', secret, '1.2.3.4', fail)).toBe(false);
	});

	it('fails closed on network errors and missing tokens', async () => {
		const down = (async () => {
			throw new Error('network down');
		}) as typeof fetch;
		expect(await verifyTurnstile('token', secret, null, down)).toBe(false);
		expect(await verifyTurnstile('', secret, null)).toBe(false);
	});
});
