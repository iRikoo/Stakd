import { error, fail, redirect } from '@sveltejs/kit';
import type { Action } from '@sveltejs/kit';
import { createIdea, getProject, updateIdea } from '#lib/server/data/index.ts';
import {
	isEnhanced,
	optionalProjectId,
	requireUserId,
	scopedError,
	stageFrom,
	str
} from '#lib/server/forms.ts';

/** The current path plus its query, minus the `/action` key SvelteKit adds to action posts. */
export function returnTo(url: URL): string {
	const params = new URLSearchParams(url.search);
	for (const key of [...params.keys()]) if (key.startsWith('/')) params.delete(key);
	const qs = params.toString();
	return url.pathname + (qs ? '?' + qs : '');
}

/**
 * The quick-add action. `'form'` reads projectId from the form, `'none'` always makes an
 * unassigned idea, and a function picks the project from the route params (404 if it isn't
 * the user's).
 */
export function createAction(
	project: 'form' | 'none' | ((params: Record<string, string>) => string)
): Action {
	return async ({ locals, params, request, url }) => {
		const userId = requireUserId(locals);
		const fixedId =
			typeof project === 'function' ? project(params as Record<string, string>) : null;
		if (fixedId !== null && !(await getProject(userId, fixedId))) error(404);
		const form = await request.formData();
		const title = str(form, 'title');
		if (title.trim() === '') {
			return fail(400, { action: 'create', field: 'title', message: 'Enter a title.' });
		}
		const projectId = fixedId ?? (project === 'form' ? optionalProjectId(form) : null);
		try {
			const idea = await createIdea(userId, { title, projectId });
			if (!idea) {
				if (fixedId !== null) error(404);
				return fail(400, {
					action: 'create',
					field: 'projectId',
					message: "That project doesn't exist."
				});
			}
		} catch (e) {
			return scopedError(e, 'create');
		}
		if (!isEnhanced(request)) redirect(303, returnTo(url));
		return { ok: true };
	};
}

export const stageAction: Action = async ({ locals, request, url }) => {
	const userId = requireUserId(locals);
	const form = await request.formData();
	try {
		const idea = await updateIdea(userId, str(form, 'id'), { stage: stageFrom(form) });
		if (!idea) error(404);
	} catch (e) {
		return scopedError(e, 'stage');
	}
	if (!isEnhanced(request)) redirect(303, returnTo(url));
	return { ok: true };
};
