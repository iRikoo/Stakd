import type { LayoutServerLoad } from './$types';
import type { NavUser } from '#lib/types.ts';
import { THEME_COOKIE, parseTheme } from '#lib/theme.ts';

export const load: LayoutServerLoad = async ({ locals, cookies }) => {
	const user: NavUser | null = locals.user ? { name: locals.user.name } : null;
	const theme = parseTheme(cookies.get(THEME_COOKIE));
	return { user, theme };
};
