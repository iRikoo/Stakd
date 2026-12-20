import { redirect } from '@sveltejs/kit';
import { dev } from '$app/env';
import { GUIDE_COOKIE } from '#lib/guide.ts';

export const actions = {
	// The no-JavaScript path for the board's "Got it" button.
	dismiss: async ({ cookies }) => {
		cookies.set(GUIDE_COOKIE, 'seen', {
			path: '/',
			maxAge: 31536000,
			sameSite: 'lax',
			httpOnly: false,
			secure: !dev
		});
		redirect(303, '/app');
	}
};
