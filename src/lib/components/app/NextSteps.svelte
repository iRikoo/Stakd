<script lang="ts">
	import { enhance } from '$app/forms';
	import type { UpNext } from '#lib/steps.ts';
	import type { Idea } from '#lib/types.ts';
	import BoardList from './BoardList.svelte';
	import StepTick from './StepTick.svelte';

	// What to do now: one step from each idea in Building.
	let { items, tickAction }: { items: UpNext<Idea>[]; tickAction: string } = $props();

	const LIMIT = 5;
	const shown = $derived(items.slice(0, LIMIT));
	const more = $derived(items.length - shown.length);

	let savingId = $state<string | null>(null);
</script>

<BoardList
	id="next-steps"
	title="Next steps"
	subtitle="One thing to do for each idea you're building."
	hint={items.length === 0 ? 'Add a step to an idea in Building and it shows up here.' : undefined}
	note={more > 0 ? `${more} more on the board, under Building.` : undefined}
>
	{#each shown as { idea, step } (idea.id)}
		<li class="flex items-start gap-3 py-3.5">
			<form
				method="POST"
				action={tickAction}
				class="flex pt-0.5"
				{@attach (node) =>
					enhance(node, () => {
						savingId = step.id;
						return async ({ update }) => {
							await update({ reset: false });
							savingId = null;
						};
					}).destroy}
			>
				<input type="hidden" name="id" value={step.id} />
				<input type="hidden" name="done" value="1" />
				<StepTick label="Mark done: {step.text}" disabled={savingId === step.id} />
			</form>
			<div class="min-w-0 flex-1">
				<p class="text-[15px] leading-snug wrap-anywhere">{step.text}</p>
				<a
					class="text-secondary hover:text-primary mt-0.5 block truncate text-sm transition-colors"
					href="/app/ideas/{idea.id}"
				>
					{idea.title}
				</a>
			</div>
		</li>
	{/each}
</BoardList>
