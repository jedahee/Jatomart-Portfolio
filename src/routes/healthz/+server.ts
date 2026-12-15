import type { RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = () =>
	new Response('ok\n', {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'no-store'
		}
	});
