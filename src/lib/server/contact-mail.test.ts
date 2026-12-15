import { describe, expect, it } from 'vitest';
import { headerSafe, ownerNotificationMail, visitorConfirmationMail } from './contact-mail';

const input = {
	name: 'Ana',
	email: 'ana@example.com',
	subject: 'Rig request\r\nBcc: victim@example.com',
	message: 'Hello, I would like a rig for a short film.',
	receivedAt: new Date('2026-12-14T10:30:00Z')
};

describe('contact emails', () => {
	it('keeps headers on a single line so a subject cannot inject recipients', () => {
		expect(headerSafe(input.subject)).toBe('Rig request Bcc: victim@example.com');
		expect(ownerNotificationMail(input).subject).not.toMatch(/[\r\n]/);
	});

	it('builds the owner notification with the visitor details and message body', () => {
		const mail = ownerNotificationMail(input);
		expect(mail.subject).toBe('New contact message: Rig request Bcc: victim@example.com');
		expect(mail.text).toContain('Email: ana@example.com');
		expect(mail.text).toContain('Hello, I would like a rig for a short film.');
	});

	it('builds the visitor confirmation in English without echoing the message body', () => {
		const mail = visitorConfirmationMail(input, 'https://jatomart.example');
		expect(mail.subject).toBe('We received your message — JATOMART');
		expect(mail.text).toContain('Everything went correctly');
		expect(mail.text).toContain('https://jatomart.example');
		expect(mail.text).not.toContain('short film');
	});
});
