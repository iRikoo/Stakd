import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import type { PublicUser } from '#lib/types.ts';
import { loginRedirectPath } from '#lib/login-redirect.ts';

export const load: LayoutServerLoad = async ({ locals, url, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const u = locals.user;
	if (!u) redirect(303, loginRedirectPath(url));
	const user: PublicUser = { name: u.name, email: u.email, image: u.image ?? null };
	return { user };
};
