import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { deleteIdea, getIdea, listProjects, updateIdea } from '#lib/server/data/index.ts';
import {
	isEnhanced,
	optionalProjectId,
	requireUserId,
	scopedError,
	stageFrom,
	str
} from '#lib/server/forms.ts';

export const load: PageServerLoad = async ({ locals, params }) => {
	const userId = requireUserId(locals);
	const [idea, projects] = await Promise.all([getIdea(userId, params.id), listProjects(userId)]);
	if (!idea) error(404);
	return { idea, projects };
};

export const actions: Actions = {
	save: async ({ locals, params, request }) => {
		const userId = requireUserId(locals);
		if (!(await getIdea(userId, params.id))) error(404);
		const form = await request.formData();
		const title = str(form, 'title');
		if (title.trim() === '') {
			return fail(400, { action: 'save', field: 'title', message: 'Enter a title.' });
		}
		try {
			const updated = await updateIdea(userId, params.id, {
				title,
				body: str(form, 'body'),
				projectId: optionalProjectId(form),
				stage: stageFrom(form)
			});
			if (!updated) {
				return fail(400, {
					action: 'save',
					field: 'projectId',
					message: "That project doesn't exist."
				});
			}
		} catch (e) {
			return scopedError(e, 'save');
		}
		if (!isEnhanced(request)) redirect(303, `/app/ideas/${params.id}?saved`);
		return { action: 'save', ok: true };
	},
	delete: async ({ locals, params }) => {
		const userId = requireUserId(locals);
		if (!(await deleteIdea(userId, params.id))) error(404);
		redirect(303, '/app');
	}
};
