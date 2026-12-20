import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import type { PublicUser } from '#lib/types.ts';

export const load: LayoutServerLoad = async ({ locals }) => {
	const u = locals.user;
	if (!u) redirect(303, '/login');
	const user: PublicUser = { name: u.name, email: u.email, image: u.image ?? null };
	return { user };
};
