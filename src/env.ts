import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SITE_URL: {
		public: true,
		schema: (value) => value
	},
	PUBLIC_SUPABASE_URL: {
		public: true,
		schema: (value) => value
	},
	SUPABASE_URL: {
		schema: (value) => value
	},
	SUPABASE_ANON_KEY: {
		schema: (value) => value
	},
	SUPABASE_SERVICE_ROLE_KEY: {
		schema: (value) => value
	},
	PROTECTED_CONTENT_SECRET: {
		schema: (value) => value
	},
	CONTACT_TO_EMAIL: {
		schema: (value) => value
	},
	CONTACT_RATE_LIMIT: {
		schema: (value) => value === undefined ? 5 : Number(value)
	},
	PUBLIC_TURNSTILE_SITE_KEY: {
		public: true,
		schema: (value) => value
	},
	TURNSTILE_SECRET_KEY: {
		schema: (value) => value
	},
	SMTP_HOST: {
		schema: (value) => value
	},
	SMTP_PORT: {
		schema: (value) => value === undefined ? 587 : Number(value)
	},
	SMTP_SECURE: {
		schema: (value) => value
	},
	SMTP_USER: {
		schema: (value) => value
	},
	SMTP_PASSWORD: {
		schema: (value) => value
	},
	SMTP_FROM: {
		schema: (value) => value
	}
});
