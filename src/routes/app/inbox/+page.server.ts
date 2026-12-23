import type { PageServerLoad } from './$types';
import { listIdeas } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { createAction, stageAction } from '#lib/server/idea-actions.ts';
import { parseViewQuery } from '#lib/view-query.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	const userId = requireUserId(locals);
	const { q } = parseViewQuery(url, []);
	return { ideas: await listIdeas(userId, { inbox: true, q }), q };
};

export const actions = {
	create: createAction(),
	stage: stageAction
};
