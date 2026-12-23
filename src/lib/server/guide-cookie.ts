import type { Cookies } from '@sveltejs/kit';
import { dev } from '$app/env';
import { GUIDE_COOKIE, type GuideState } from '#lib/guide.ts';

export function rememberGuide(cookies: Cookies, value: GuideState): void {
	cookies.set(GUIDE_COOKIE, value, {
		path: '/',
		maxAge: 31536000,
		sameSite: 'lax',
		// The checklist also sets it in the browser.
		httpOnly: false,
		secure: !dev
	});
}
