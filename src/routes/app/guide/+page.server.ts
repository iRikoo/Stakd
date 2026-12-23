import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { doneSteps, FIRST_STEPS, GUIDE_COOKIE } from '#lib/guide.ts';
import { listIdeas } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { rememberGuide } from '#lib/server/guide-cookie.ts';

export const load: PageServerLoad = async ({ locals, cookies }) => {
	const userId = requireUserId(locals);
	const hidden = cookies.get(GUIDE_COOKIE) === 'seen';
	// Only offer the checklist again while something on it is left to do.
	const canReopen = hidden && doneSteps(await listIdeas(userId)).length < FIRST_STEPS.length;
	return { canReopen };
};

export const actions: Actions = {
	// The no-JavaScript path for the checklist's "Hide this" button.
	dismiss: ({ cookies }) => {
		rememberGuide(cookies, 'seen');
		redirect(303, '/app');
	},
	show: ({ cookies }) => {
		rememberGuide(cookies, 'started');
		redirect(303, '/app');
	}
};
