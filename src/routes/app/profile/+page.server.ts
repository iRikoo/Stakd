import type { PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';
import { countIdeasByStage, listProjects } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';

export const load: PageServerLoad = async ({ locals, request }) => {
	const userId = requireUserId(locals);
	const [stages, projects, accounts] = await Promise.all([
		countIdeasByStage(userId),
		listProjects(userId),
		auth.api.listUserAccounts({ headers: request.headers })
	]);
	return {
		joined: locals.user!.createdAt,
		// People who only use Google have no password here to change.
		hasPassword: accounts.some((a) => a.providerId === 'credential'),
		counts: {
			ideas: Object.values(stages).reduce((sum, n) => sum + n, 0),
			projects: projects.length,
			shipped: stages.shipped ?? 0
		}
	};
};
