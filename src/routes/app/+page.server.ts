import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { createIdea, listIdeas, listProjects, updateIdea } from '#lib/server/data/index.ts';
import {
	actionError,
	optionalProjectId,
	requireUserId,
	stageFrom,
	str
} from '#lib/server/forms.ts';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = requireUserId(locals);
	const [ideas, projects] = await Promise.all([listIdeas(userId), listProjects(userId)]);
	return { ideas, projects };
};

export const actions: Actions = {
	create: async ({ locals, request }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		const title = str(form, 'title');
		if (title.trim() === '') {
			return fail(400, { field: 'title', message: 'Enter a title.' });
		}
		try {
			const idea = await createIdea(userId, { title, projectId: optionalProjectId(form) });
			if (!idea) return fail(400, { field: 'projectId', message: "That project doesn't exist." });
		} catch (e) {
			return actionError(e);
		}
		return { ok: true };
	},
	stage: async ({ locals, request }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		try {
			const idea = await updateIdea(userId, str(form, 'id'), { stage: stageFrom(form) });
			if (!idea) error(404);
		} catch (e) {
			return actionError(e);
		}
		return { ok: true };
	}
};
