import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	createIdea,
	deleteProject,
	getProject,
	listIdeas,
	listProjects,
	renameProject,
	updateIdea
} from '#lib/server/data/index.ts';
import { isEnhanced, requireUserId, scopedError, stageFrom, str } from '#lib/server/forms.ts';

export const load: PageServerLoad = async ({ locals, params }) => {
	const userId = requireUserId(locals);
	const project = await getProject(userId, params.id);
	if (!project) error(404);
	const [ideas, projects] = await Promise.all([
		listIdeas(userId, { projectId: project.id }),
		listProjects(userId)
	]);
	return { project, ideas, projects };
};

export const actions: Actions = {
	rename: async ({ locals, params, request }) => {
		const userId = requireUserId(locals);
		if (!(await getProject(userId, params.id))) error(404);
		const form = await request.formData();
		const name = str(form, 'name');
		if (name.trim() === '') {
			return fail(400, { action: 'rename', field: 'name', message: 'Enter a name.' });
		}
		try {
			if (!(await renameProject(userId, params.id, name))) error(404);
		} catch (e) {
			return scopedError(e, 'rename');
		}
		if (!isEnhanced(request)) redirect(303, `/app/projects/${params.id}`);
		return { ok: true };
	},
	delete: async ({ locals, params }) => {
		const userId = requireUserId(locals);
		if (!(await deleteProject(userId, params.id))) error(404);
		redirect(303, '/app/projects');
	},
	create: async ({ locals, params, request }) => {
		const userId = requireUserId(locals);
		if (!(await getProject(userId, params.id))) error(404);
		const form = await request.formData();
		const title = str(form, 'title');
		if (title.trim() === '') {
			return fail(400, { action: 'create', field: 'title', message: 'Enter a title.' });
		}
		try {
			const idea = await createIdea(userId, { title, projectId: params.id });
			if (!idea) error(404);
		} catch (e) {
			return scopedError(e, 'create');
		}
		if (!isEnhanced(request)) redirect(303, `/app/projects/${params.id}`);
		return { ok: true };
	},
	stage: async ({ locals, params, request }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		try {
			const idea = await updateIdea(userId, str(form, 'id'), { stage: stageFrom(form) });
			if (!idea) error(404);
		} catch (e) {
			return scopedError(e, 'stage');
		}
		if (!isEnhanced(request)) redirect(303, `/app/projects/${params.id}`);
		return { ok: true };
	}
};
