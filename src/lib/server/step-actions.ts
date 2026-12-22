import { error, redirect } from '@sveltejs/kit';
import type { Action, RequestEvent } from '@sveltejs/kit';
import { addStep, deleteStep, updateStep } from '#lib/server/data/index.ts';
import { isEnhanced, requireUserId, scopedError, str } from '#lib/server/forms.ts';
import { returnTo } from '#lib/server/idea-actions.ts';

/** Wraps one step change with the shared parts: sign-in, 404, form errors and no-JS redirect. */
function stepAction(change: (userId: string, form: FormData) => Promise<boolean>): Action {
	return async ({ locals, request, url }: RequestEvent) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		try {
			if (!(await change(userId, form))) error(404);
		} catch (e) {
			return scopedError(e, 'step');
		}
		if (!isEnhanced(request)) redirect(303, returnTo(url));
		return { ok: true };
	};
}

/** Used by every page that shows steps. `id` is the idea for addStep, the step for the rest. */
export const stepActions = {
	addStep: stepAction((userId, form) => addStep(userId, str(form, 'id'), str(form, 'text'))),
	// Emptying a step removes it.
	editStep: stepAction((userId, form) =>
		str(form, 'text').trim() === ''
			? deleteStep(userId, str(form, 'id'))
			: updateStep(userId, str(form, 'id'), { text: str(form, 'text') })
	),
	tickStep: stepAction((userId, form) =>
		updateStep(userId, str(form, 'id'), { done: str(form, 'done') === '1' })
	),
	deleteStep: stepAction((userId, form) => deleteStep(userId, str(form, 'id')))
};
