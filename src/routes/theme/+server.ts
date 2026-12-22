import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { dev } from '$app/env';
import { THEME_COOKIE, parseTheme, themeRedirect } from '#lib/theme.ts';

export const POST: RequestHandler = async ({ request, cookies, url }) => {
	const form = await request.formData();
	const value = form.get('theme');
	if (value === 'system') {
		// No cookie means follow the device.
		cookies.delete(THEME_COOKIE, { path: '/', secure: !dev });
	} else {
		const theme = parseTheme(typeof value === 'string' ? value : null);
		if (!theme) error(400, 'Invalid theme');
		cookies.set(THEME_COOKIE, theme, {
			path: '/',
			maxAge: 31536000,
			sameSite: 'lax',
			httpOnly: false,
			secure: !dev
		});
	}
	redirect(303, themeRedirect(request.headers.get('referer'), url.origin));
};
