<script lang="ts">
	import { enhance } from '$app/forms';
	import type { UpNext } from '#lib/steps.ts';
	import type { Idea } from '#lib/types.ts';
	import StepTick from './StepTick.svelte';

	// What to do now: one step from each idea in Building.
	let { items, tickAction }: { items: UpNext<Idea>[]; tickAction: string } = $props();

	const LIMIT = 5;
	const shown = $derived(items.slice(0, LIMIT));
	const more = $derived(items.length - shown.length);

	let savingId = $state<string | null>(null);
</script>

<section aria-labelledby="next-steps">
	<h2 id="next-steps" class="text-xl tracking-tight">Next steps</h2>
	{#if items.length === 0}
		<p
			class="text-secondary border-base-content/15 mt-3 rounded-2xl border border-dashed px-5 py-4 text-sm"
		>
			Add a step to an idea in Building and it shows up here.
		</p>
	{:else}
		<p class="text-secondary mt-1 mb-4 text-sm">
			One thing to do for each idea you're building. Tick it off and the following one comes up.
		</p>
		<div class="rise bg-base-200 rounded-2xl px-5 py-1">
			<ul class="divide-base-content/8 divide-y">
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
			</ul>
		</div>
		{#if more > 0}
			<p class="text-secondary mt-3 px-5 text-sm">{more} more on the board, under Building.</p>
		{/if}
	{/if}
</section>
