import type { LayoutServerLoad } from './$types';
import type { NavUser } from '#lib/types.ts';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user: NavUser | null = locals.user ? { name: locals.user.name } : null;
	return { user };
};
