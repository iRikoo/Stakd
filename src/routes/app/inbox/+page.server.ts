import type { PageServerLoad } from './$types';
import { listIdeas, listProjects } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { createAction, stageAction } from '#lib/server/idea-actions.ts';
import { parseViewQuery } from '#lib/view-query.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	const userId = requireUserId(locals);
	const { q } = parseViewQuery(url, []);
	const [ideas, projects] = await Promise.all([
		listIdeas(userId, { inbox: true, q }),
		listProjects(userId)
	]);
	return { ideas, projects, q };
};

export const actions = {
	create: createAction('none'),
	stage: stageAction
};
