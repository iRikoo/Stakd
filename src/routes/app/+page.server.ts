import type { PageServerLoad } from './$types';
import { listIdeas, listProjects } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { createAction, stageAction } from '#lib/server/idea-actions.ts';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = requireUserId(locals);
	const [ideas, projects] = await Promise.all([listIdeas(userId), listProjects(userId)]);
	return { ideas, projects };
};

export const actions = {
	create: createAction('form'),
	stage: stageAction
};
