import type { PageServerLoad } from './$types';
import { listIdeas, listProjects } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { createAction, stageAction } from '#lib/server/idea-actions.ts';
import { quietIdeas, quietLabel } from '#lib/quiet-ideas.ts';
import { stepActions } from '#lib/server/step-actions.ts';
import { upNext } from '#lib/steps.ts';
import { parseViewQuery } from '#lib/view-query.ts';
import { GUIDE_COOKIE, guideSeen } from '#lib/guide.ts';

export const load: PageServerLoad = async ({ locals, url, cookies }) => {
	const userId = requireUserId(locals);
	const { q } = parseViewQuery(url, []);
	const [ideas, projects] = await Promise.all([listIdeas(userId, { q }), listProjects(userId)]);
	const now = new Date();
	// A search is about finding one idea, so both lists under the board stay out of the way.
	const quiet = q ? [] : quietIdeas(ideas, now);
	return {
		ideas,
		projects,
		q,
		quiet: quiet.map((idea) => ({ idea, label: quietLabel(idea.updatedAt, now) })),
		upNext: q ? [] : upNext(ideas, new Set(quiet.map((idea) => idea.id))),
		showWelcome: !guideSeen(cookies.get(GUIDE_COOKIE))
	};
};

export const actions = {
	create: createAction(),
	stage: stageAction,
	...stepActions
};
