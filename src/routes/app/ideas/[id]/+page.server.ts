import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { ideaHistory } from '#lib/history.ts';
import {
	deleteIdea,
	getIdea,
	listMoves,
	listProjects,
	listTags,
	updateIdea
} from '#lib/server/data/index.ts';
import { stepActions } from '#lib/server/step-actions.ts';
import {
	isEnhanced,
	optionalProjectId,
	requireUserId,
	actionError,
	stageFrom,
	str
} from '#lib/server/forms.ts';

export const load: PageServerLoad = async ({ locals, params }) => {
	const userId = requireUserId(locals);
	const [idea, projects, tags, moves] = await Promise.all([
		getIdea(userId, params.id),
		listProjects(userId),
		listTags(userId),
		listMoves(userId, params.id)
	]);
	if (!idea) error(404);
	return { idea, projects, tags, history: ideaHistory(idea, moves, new Date()) };
};

export const actions: Actions = {
	save: async ({ locals, params, request }) => {
		const userId = requireUserId(locals);
		if (!(await getIdea(userId, params.id))) error(404);
		const form = await request.formData();
		const title = str(form, 'title');
		const values = {
			title,
			body: str(form, 'body'),
			tags: str(form, 'tags'),
			link: str(form, 'link'),
			projectId: str(form, 'projectId') || 'inbox',
			stage: str(form, 'stage')
		};
		const failed = (field: string, message: string) =>
			fail(400, { action: 'save', field, message, values });
		if (title.trim() === '') return failed('title', 'Enter a title.');
		try {
			const updated = await updateIdea(userId, params.id, {
				title,
				body: values.body,
				// Left alone when the form doesn't have the field.
				link: form.has('link') ? values.link : undefined,
				tags: form.has('tags') ? values.tags : undefined,
				projectId: optionalProjectId(form),
				stage: stageFrom(form)
			});
			if (!updated) return failed('projectId', "That project doesn't exist.");
		} catch (e) {
			const r = actionError(e);
			return failed(r.data.field, r.data.message);
		}
		if (!isEnhanced(request)) redirect(303, `/app/ideas/${params.id}?saved`);
		return { action: 'save', ok: true };
	},
	...stepActions,
	delete: async ({ locals, params }) => {
		const userId = requireUserId(locals);
		if (!(await deleteIdea(userId, params.id))) error(404);
		redirect(303, '/app');
	}
};
