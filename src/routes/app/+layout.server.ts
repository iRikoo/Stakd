import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import type { PublicUser } from '#lib/types.ts';
import { listNotices } from '#lib/server/data/index.ts';
import { loginRedirectPath } from '#lib/login-redirect.ts';

export const load: LayoutServerLoad = async ({ locals, url, depends }) => {
	depends('app:notices');
	const u = locals.user;
	if (!u) redirect(303, loginRedirectPath(url));
	const user: PublicUser = { name: u.name, email: u.email, image: u.image ?? null };
	return { user, notices: await listNotices(u.id) };
};
