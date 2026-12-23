import type { RequestHandler } from './$types';
import { exportText } from '#lib/export-text.ts';
import { listIdeas, listMovesByIdea, listProjects } from '#lib/server/data/index.ts';
import { requireUserId } from '#lib/server/forms.ts';

/** Downloads everything the person has saved as one text file. */
export const GET: RequestHandler = async ({ locals }) => {
	const userId = requireUserId(locals);
	const [projects, ideas, moves] = await Promise.all([
		listProjects(userId),
		listIdeas(userId),
		listMovesByIdea(userId)
	]);
	const now = new Date();
	const text = exportText({ user: locals.user!, projects, ideas, moves, now });
	return new Response(text, {
		headers: {
			'content-type': 'text/plain; charset=utf-8',
			'content-disposition': `attachment; filename="stacknote-${now.toISOString().slice(0, 10)}.txt"`
		}
	});
};
