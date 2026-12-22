import type { Attachment } from 'svelte/attachments';

/**
 * Makes a `<details>` behave like a menu: it closes on Escape (focus goes back to its button),
 * on a click outside, and when focus moves out of it.
 */
export const menu: Attachment<HTMLDetailsElement> = (details) => {
	const outside = (target: EventTarget | null) =>
		target instanceof Node && !details.contains(target);
	const onclick = (e: MouseEvent) => {
		// A button that removed itself when clicked is no longer inside, but wasn't outside either.
		if (details.open && outside(e.target) && (e.target as Node).isConnected) details.open = false;
	};
	const onkeydown = (e: KeyboardEvent) => {
		if (details.open && e.key === 'Escape') closeMenu(details);
	};
	const onfocusout = (e: FocusEvent) => {
		if (outside(e.relatedTarget)) details.open = false;
	};
	document.addEventListener('click', onclick);
	document.addEventListener('keydown', onkeydown);
	details.addEventListener('focusout', onfocusout);
	return () => {
		document.removeEventListener('click', onclick);
		document.removeEventListener('keydown', onkeydown);
		details.removeEventListener('focusout', onfocusout);
	};
};

/** Closes the menu and puts focus back on its button. */
export function closeMenu(details: HTMLDetailsElement | undefined): void {
	if (!details) return;
	details.open = false;
	details.querySelector('summary')?.focus();
}
