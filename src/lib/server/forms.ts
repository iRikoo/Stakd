import { error, fail } from '@sveltejs/kit';
import type { ActionFailure } from '@sveltejs/kit';
import { ValidationError } from '#lib/server/data/index.ts';
import { isStage } from '#lib/stages.ts';
import type { Stage } from '#lib/stages.ts';

/** A form field as a string, or '' when it is missing or not text. */
export function str(form: FormData, name: string): string {
	const v = form.get(name);
	return typeof v === 'string' ? v : '';
}

/** A project id from a select; '' and 'inbox' both mean "no project". */
export function optionalProjectId(form: FormData, name = 'projectId'): string | null {
	const v = str(form, name);
	return v === '' || v === 'inbox' ? null : v;
}

export function stageFrom(form: FormData, name = 'stage'): Stage {
	const v = str(form, name);
	if (!isStage(v)) throw new ValidationError('stage', 'Pick a valid stage.');
	return v;
}

export function actionError(e: unknown): ActionFailure<{ field: string; message: string }> {
	if (e instanceof ValidationError) return fail(400, { field: e.field, message: e.message });
	throw e;
}

export function requireUserId(locals: App.Locals): string {
	if (!locals.user) error(401);
	return locals.user.id;
}

/** True for requests made by SvelteKit's `enhance` (it sets this header on every submit). */
export function isEnhanced(request: Request): boolean {
	return request.headers.get('x-sveltekit-action') === 'true';
}

/** Like `actionError`, but tags the failure with the action it came from so pages can scope it. */
export function scopedError(e: unknown, action: string) {
	const r = actionError(e);
	return fail(r.status, { action, ...r.data });
}
