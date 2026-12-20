import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { auth } from '#lib/server/auth.ts';
import { loginRedirectPath } from '#lib/login-redirect.ts';
import { safeRedirect } from '#lib/safe-redirect.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	// Guard on the matched route, not the raw path: SvelteKit routes on the decoded
	// path, so `/%61pp` must be treated like `/app`. Unmatched routes have no id.
	const id = event.route.id;
	const isApp = id === '/app' || !!id?.startsWith('/app/');
	if (isApp && !session) {
		redirect(303, loginRedirectPath(event.url));
	}
	if ((id === '/(auth)/login' || id === '/(auth)/signup') && session) {
		redirect(303, safeRedirect(event.url.searchParams.get('redirectTo')));
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = handleBetterAuth;
