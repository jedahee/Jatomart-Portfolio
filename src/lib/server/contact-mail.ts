export type ContactMailInput = {
	name: string;
	email: string;
	subject: string;
	message: string;
	receivedAt: Date;
};

const dateFormat = new Intl.DateTimeFormat('en-GB', {
	dateStyle: 'full',
	timeStyle: 'short',
	timeZone: 'Europe/Madrid'
});

/** Strips line breaks and control characters so a value can never add headers or extra lines to an email. */
export function headerSafe(value: string, maxLength = 200): string {
	return value.replace(/[\r\n\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function ownerNotificationMail(input: ContactMailInput) {
	return {
		subject: headerSafe(`New contact message: ${input.subject}`),
		text: [
			'A new message was sent through the portfolio contact form.',
			'',
			`Name: ${headerSafe(input.name, 120)}`,
			`Email: ${headerSafe(input.email, 254)}`,
			`Subject: ${headerSafe(input.subject, 180)}`,
			`Received: ${dateFormat.format(input.receivedAt)}`,
			'',
			'Message:',
			input.message,
			'',
			'Reply directly to this email to answer the sender. The message is also stored in the admin panel.'
		].join('\n')
	};
}

export function visitorConfirmationMail(input: ContactMailInput, siteUrl: string) {
	return {
		subject: headerSafe('We received your message — JATOMART'),
		text: [
			`Hi ${headerSafe(input.name, 120)},`,
			'',
			'Everything went correctly: your message has reached JATOMART and has been stored safely.',
			'It will be read personally, and you will receive a reply at this email address.',
			'',
			`Subject: ${headerSafe(input.subject, 180)}`,
			`Received: ${dateFormat.format(input.receivedAt)}`,
			'',
			'There is nothing else you need to do. If you did not send this message, you can ignore this email.',
			'',
			'JATOMART',
			headerSafe(siteUrl, 300)
		].join('\n')
	};
}
