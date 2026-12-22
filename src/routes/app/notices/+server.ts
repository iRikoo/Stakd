import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { dismissNotices } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';
import { themeRedirect } from '#lib/theme.ts';

/** Dismisses the reminders of every `id` sent, then goes back to the page the bell was on. */
export const POST: RequestHandler = async ({ locals, request, url }) => {
	const userId = requireUserId(locals);
	const form = await request.formData();
	const ids = form.getAll('id').filter((id) => typeof id === 'string');
	await dismissNotices(userId, ids);
	// The bell reloads its own list, so it only needs to know this worked.
	if (request.headers.get('accept') === 'application/json') {
		return new Response(null, { status: 204 });
	}
	redirect(303, themeRedirect(request.headers.get('referer'), url.origin));
};
