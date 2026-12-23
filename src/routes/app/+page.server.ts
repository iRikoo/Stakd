import type { PageServerLoad } from './$types';
import { listIdeas, listProjects } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { createAction, moveAction, stageAction } from '#lib/server/idea-actions.ts';
import { quietIdeas, quietLabel } from '#lib/quiet-ideas.ts';
import { stepActions } from '#lib/server/step-actions.ts';
import { upNext } from '#lib/steps.ts';
import { parseViewQuery } from '#lib/view-query.ts';
import { checklist, GUIDE_COOKIE } from '#lib/guide.ts';
import { rememberGuide } from '#lib/server/guide-cookie.ts';

export const load: PageServerLoad = async ({ locals, url, cookies }) => {
	const userId = requireUserId(locals);
	const { q } = parseViewQuery(url, []);
	const [ideas, projects] = await Promise.all([
		listIdeas(userId, { q, sort: 'priority' }),
		listProjects(userId)
	]);
	const now = new Date();
	// A search is about finding one idea, so both lists under the board stay out of the way.
	const quiet = q ? [] : quietIdeas(ideas, now);
	// A search only loads the ideas it found, so it can't tell which first steps are done.
	const guide = q ? null : checklist(cookies.get(GUIDE_COOKIE), ideas);
	if (guide?.remember) rememberGuide(cookies, guide.remember);
	return {
		ideas,
		projects,
		q,
		quiet: quiet.map((idea) => ({ idea, label: quietLabel(idea.updatedAt, now) })),
		upNext: q ? [] : upNext(ideas, new Set(quiet.map((idea) => idea.id))),
		firstSteps: guide?.done ?? null
	};
};

export const actions = {
	create: createAction(),
	stage: stageAction,
	move: moveAction,
	...stepActions
};
