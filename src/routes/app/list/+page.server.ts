import type { PageServerLoad } from './$types';
import { listIdeas, listProjects } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { stageAction } from '#lib/server/idea-actions.ts';
import { parseViewQuery, toFilter } from '#lib/view-query.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	const userId = requireUserId(locals);
	const projects = await listProjects(userId);
	const view = parseViewQuery(
		url,
		projects.map((p) => p.id)
	);
	const ideas = await listIdeas(userId, toFilter(view));
	return { ideas, projects, view };
};

export const actions = { stage: stageAction };
