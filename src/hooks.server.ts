import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { auth } from '#lib/server/auth.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	const { pathname, search } = event.url;
	const isApp = pathname === '/app' || pathname.startsWith('/app/');
	if (isApp && !session) {
		redirect(303, `/login?redirectTo=${encodeURIComponent(pathname + search)}`);
	}
	if ((pathname === '/login' || pathname === '/signup') && session) {
		redirect(303, '/app');
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = handleBetterAuth;
