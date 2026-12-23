import { redirect } from '@sveltejs/kit';
import { sequence, type Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { auth } from '#lib/server/auth.ts';
import { loginRedirectPath } from '#lib/login-redirect.ts';
import { safeRedirect } from '#lib/safe-redirect.ts';
import { THEME_COOKIE, injectTheme, parseTheme, themeAttr } from '#lib/theme.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	// Guard on the matched route id AND the decoded path: SvelteKit routes on the decoded
	// path (`/%61pp` is `/app`), and unmatched `/app/*` paths have no route id.
	const id = event.route.id;
	let decoded = '';
	try {
		decoded = decodeURI(event.url.pathname);
	} catch {
		// malformed escape: the route id check still applies
	}
	const isApp =
		id === '/app' || !!id?.startsWith('/app/') || decoded === '/app' || decoded.startsWith('/app/');
	if (isApp && !session) {
		redirect(303, loginRedirectPath(event.url));
	}
	if ((id === '/(auth)/login' || id === '/(auth)/signup') && session) {
		redirect(303, safeRedirect(event.url.searchParams.get('redirectTo')));
	}

	const response = await svelteKitHandler({ event, resolve, auth, building });
	if (isApp) response.headers.set('cache-control', 'private, no-store');
	return response;
};

// Puts the stored theme on <html> in the server HTML, so the page never flashes the wrong theme.
const handleTheme: Handle = ({ event, resolve }) => {
	const attr = themeAttr(parseTheme(event.cookies.get(THEME_COOKIE)));
	return resolve(event, {
		transformPageChunk: ({ html }) => injectTheme(html, attr)
	});
};

// The content security policy is set in vite.config.ts.
const handleHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('x-frame-options', 'DENY');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	return response;
};

export const handle: Handle = sequence(handleHeaders, handleTheme, handleBetterAuth);
