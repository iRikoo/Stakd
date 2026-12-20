import type { LayoutServerLoad } from './$types';
import type { PublicUser } from '#lib/types.ts';

export const load: LayoutServerLoad = async ({ locals }) => {
	const u = locals.user;
	const user: PublicUser | null = u
		? { name: u.name, email: u.email, image: u.image ?? null }
		: null;
	return { user };
};
