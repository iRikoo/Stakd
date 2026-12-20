import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	countIdeasByProject,
	countIdeasByProjectStage,
	createProject,
	listProjects
} from '#lib/server/data/index.ts';
import { isEnhanced, requireUserId, scopedError, str } from '#lib/server/forms.ts';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = requireUserId(locals);
	const [projects, counts, byStage] = await Promise.all([
		listProjects(userId),
		countIdeasByProject(userId),
		countIdeasByProjectStage(userId)
	]);
	return {
		projects: projects.map((p) => ({
			...p,
			ideaCount: counts[p.id] ?? 0,
			stages: byStage[p.id] ?? {}
		}))
	};
};

export const actions: Actions = {
	create: async ({ locals, request }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		const name = str(form, 'name');
		if (name.trim() === '') {
			return fail(400, { action: 'create', field: 'name', message: 'Enter a name.' });
		}
		try {
			await createProject(userId, { name });
		} catch (e) {
			return scopedError(e, 'create');
		}
		if (!isEnhanced(request)) redirect(303, '/app/projects');
		return { ok: true };
	}
};
