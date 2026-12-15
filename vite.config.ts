import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter(),
			// Origin checking is enforced in src/hooks.server.ts with support for configured
			// public origins (localhost + tunnel/production). Using '*' disables SvelteKit's
			// built-in single-origin check; our hook still validates the Origin header.
			csrf: {
				trustedOrigins: ['*']
			},
			csp: {
				mode: 'auto',
				directives: {
					'default-src': ['self'],
					'base-uri': ['self'],
					'object-src': ['none'],
					'frame-ancestors': ['none'],
					'form-action': ['self'],
					'script-src': ['self', 'https://challenges.cloudflare.com'],
					'style-src': ['self'],
					'style-src-attr': ['unsafe-inline'],
					'img-src': ['self', 'data:', 'blob:', 'https://*.supabase.co', 'http://127.0.0.1:54321', 'http://localhost:54321', 'https://i.ytimg.com'],
					'font-src': ['self', 'data:'],
					'connect-src': ['self', 'https://*.supabase.co', 'http://127.0.0.1:54321', 'http://localhost:54321', 'https://www.youtube.com', 'https://challenges.cloudflare.com'],
					'media-src': ['self', 'https://*.supabase.co', 'http://127.0.0.1:54321', 'http://localhost:54321'],
					'frame-src': ['https://www.youtube-nocookie.com', 'https://www.youtube.com', 'https://challenges.cloudflare.com']
				}
			}
		})
	],
	server: { host: '0.0.0.0' },
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
});
