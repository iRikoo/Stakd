<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Icon from '#lib/components/Icon.svelte';
	import { finishSave } from '#lib/save-form.ts';
	import type { Idea } from '#lib/types.ts';
	import { actionHref } from '#lib/view-query.ts';

	// Moves a card within its column by tap or keyboard, where dragging isn't possible.
	let { idea, column }: { idea: Idea; column: readonly Idea[] } = $props();

	const at = $derived(column.findIndex((i) => i.id === idea.id));
	const above = $derived(column[at - 1]);
	const below = $derived(column[at + 1]);

	let button: HTMLButtonElement | undefined = $state();
	let popover: HTMLElement | undefined = $state();
	let saving = $state(false);
	let place = $state('');

	// In rem, like the menu itself, which grows with the text.
	const WIDTH = 10;
	const HEIGHT = 7.625;

	// A popover isn't cut off by the board's edges, but has to be put next to its button by hand.
	// Without JavaScript it opens in the middle of the screen.
	function put(e: ToggleEvent) {
		if (e.newState !== 'open' || !button) return;
		const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
		const height = HEIGHT * rem;
		const r = button.getBoundingClientRect();
		const left = Math.max(8, r.right - WIDTH * rem) + scrollX;
		const fits = r.bottom + 4 + height <= innerHeight;
		const top = (fits ? r.bottom + 4 : r.top - 4 - height) + scrollY;
		place = `position: absolute; inset: auto; margin: 0; left: ${left}px; top: ${top}px`;
	}

	const item =
		'hover:bg-base-content/5 focus-visible:bg-base-content/5 flex h-9 w-full items-center rounded-xl px-2.5 text-left transition-colors disabled:pointer-events-none disabled:opacity-40';
</script>

<button
	bind:this={button}
	class="text-secondary hover:bg-base-300 hover:text-base-content -my-1 -mr-1 grid size-6 shrink-0 place-items-center rounded-md transition-colors"
	type="button"
	popovertarget="move-{idea.id}"
	aria-label="Move {idea.title}, {at + 1} of {column.length}"
	title="Move"
	disabled={saving}
>
	<Icon name="more" stroke={3} />
</button>
<form
	bind:this={popover}
	id="move-{idea.id}"
	popover="auto"
	style={place}
	class="border-base-content/10 text-base-content w-40 rounded-2xl border bg-(--card-surface) p-1.5 text-sm shadow-lg"
	method="POST"
	action={actionHref(page.url, 'move')}
	onbeforetoggle={put}
	{@attach (node) =>
		enhance(node, () => {
			popover?.hidePopover();
			saving = true;
			return async (saved) => {
				await finishSave(saved);
				saving = false;
				// Moving the card in the page drops focus, so give it back once the button is usable.
				requestAnimationFrame(() => button?.focus());
			};
		}).destroy}
>
	<input type="hidden" name="id" value={idea.id} />
	<input type="hidden" name="stage" value={idea.stage} />
	<button class={item} type="submit" disabled={!above}>Move to top</button>
	<button class={item} type="submit" name="before" value={above?.id} disabled={!above}>
		Move up
	</button>
	<button class={item} type="submit" name="after" value={below?.id} disabled={!below}>
		Move down
	</button>
</form>
