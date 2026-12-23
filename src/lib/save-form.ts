import type { Attachment } from 'svelte/attachments';
import { enhance, type SubmitFunction } from '$app/forms';
import { refreshAll } from '$app/navigation';

type Saved = Parameters<Exclude<Awaited<ReturnType<SubmitFunction>>, void>>[0];

/**
 * Shows the result of a save. Someone who has moved to another page by then stays there and sees it
 * updated, but a problem takes them back to the form. `reset` empties the form after a success.
 */
export async function finishSave(
	{ action, result, update }: Pick<Saved, 'action' | 'result' | 'update'>,
	{ reset = false } = {}
): Promise<void> {
	const left = action.pathname !== location.pathname;
	if (left && result.type === 'success') await refreshAll();
	// SvelteKit would also go back when only the search has changed.
	else await update({ reset, navigate: left });
}

/** Submits a form without a page load and keeps what is in it. `busy` hears when it starts and ends. */
export const saveForm =
	(busy?: (saving: boolean) => void): Attachment<HTMLFormElement> =>
	(form) =>
		enhance(form, () => {
			busy?.(true);
			return async (saved) => {
				await finishSave(saved);
				busy?.(false);
			};
		}).destroy;
