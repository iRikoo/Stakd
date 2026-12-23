import { error, fail, redirect } from '@sveltejs/kit';
import type { Action } from '@sveltejs/kit';
import { createIdea, getProject, placeIdea, updateIdea } from '#lib/server/data/index.ts';
import { isEnhanced, requireUserId, scopedError, stageFrom, str } from '#lib/server/forms.ts';
import { queryWithoutActions } from '#lib/view-query.ts';

/** The current path plus its query, minus the `/action` key SvelteKit adds to action posts. */
export function returnTo(url: URL): string {
	const qs = queryWithoutActions(url.search);
	return url.pathname + (qs ? '?' + qs : '');
}

/**
 * The quick-add action. Ideas are unassigned unless `projectFrom` picks a project from the
 * route params (404 if it isn't the user's).
 */
export function createAction(projectFrom?: (params: Record<string, string>) => string): Action {
	return async ({ locals, params, request, url }) => {
		const userId = requireUserId(locals);
		const projectId = projectFrom ? projectFrom(params as Record<string, string>) : null;
		if (projectId !== null && !(await getProject(userId, projectId))) error(404);
		const form = await request.formData();
		const title = str(form, 'title');
		if (title.trim() === '') {
			return fail(400, { action: 'create', field: 'title', message: 'Enter a title.' });
		}
		try {
			const idea = await createIdea(userId, { title, projectId });
			// Null means the project was deleted since the check above.
			if (!idea) error(404);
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

/** Puts a card right above the `before` idea or right below the `after` one, else on top. */
export const moveAction: Action = async ({ locals, request, url }) => {
	const userId = requireUserId(locals);
	const form = await request.formData();
	const anchor = { before: str(form, 'before'), after: str(form, 'after') };
	try {
		if (!(await placeIdea(userId, str(form, 'id'), stageFrom(form), anchor))) error(404);
	} catch (e) {
		return scopedError(e, 'stage');
	}
	if (!isEnhanced(request)) redirect(303, returnTo(url));
	return { ok: true };
};
