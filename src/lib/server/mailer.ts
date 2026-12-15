import nodemailer, { type Transporter } from 'nodemailer';
// @ts-ignore - ambient $env types may be missing in clean CI builds
import { env as privateEnv } from '$env/dynamic/private';
const { CONTACT_TO_EMAIL, SMTP_FROM, SMTP_HOST, SMTP_PASSWORD, SMTP_PORT, SMTP_SECURE, SMTP_USER } = privateEnv;
import { headerSafe } from '#lib/server/contact-mail';

let transporter: Transporter | null = null;

export function isMailConfigured(): boolean {
	return Boolean(CONTACT_TO_EMAIL && SMTP_HOST && SMTP_FROM);
}

function getTransporter(): Transporter {
	if (!transporter) {
		transporter = nodemailer.createTransport({
			host: SMTP_HOST,
			port: SMTP_PORT ?? 587,
			secure: SMTP_SECURE === 'true',
			auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
			connectionTimeout: 10_000,
			greetingTimeout: 10_000,
			socketTimeout: 15_000,
			disableFileAccess: true,
			disableUrlAccess: true
		});
	}
	return transporter;
}

export async function sendMail(options: { to: string; replyTo?: string; subject: string; text: string }): Promise<boolean> {
	if (!isMailConfigured() || !SMTP_FROM) return false;
	try {
		await getTransporter().sendMail({
			from: SMTP_FROM,
			to: headerSafe(options.to, 254),
			replyTo: options.replyTo ? headerSafe(options.replyTo, 254) : undefined,
			subject: headerSafe(options.subject),
			text: options.text
		});
		return true;
	} catch (error) {
		// Log only the error class and message: never the recipient, body or SMTP credentials.
		console.error('Contact email could not be sent:', error instanceof Error ? error.name : 'unknown error');
		return false;
	}
}
