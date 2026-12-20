import type { PageServerLoad } from './$types';
import { listIdeas, listProjects } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { createAction, stageAction } from '#lib/server/idea-actions.ts';
import { parseViewQuery } from '#lib/view-query.ts';
import { GUIDE_COOKIE, guideSeen } from '#lib/guide.ts';

export const load: PageServerLoad = async ({ locals, url, cookies }) => {
	const userId = requireUserId(locals);
	const { q } = parseViewQuery(url, []);
	const [ideas, projects] = await Promise.all([listIdeas(userId, { q }), listProjects(userId)]);
	return { ideas, projects, q, showWelcome: !guideSeen(cookies.get(GUIDE_COOKIE)) };
};

export const actions = {
	create: createAction('form'),
	stage: stageAction
};
