<script lang="ts">
	import { enhance } from '$app/forms';
	import { nextStep } from '#lib/steps.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import { STAGE_LABELS } from '#lib/stages.ts';
	import type { Idea } from '#lib/types.ts';

	// Ideas that were moving and have gone quiet. `label` comes from the server, so the two
	// clocks can't disagree.
	let {
		items,
		stageAction
	}: {
		items: { idea: Idea; label: string }[];
		stageAction: string;
	} = $props();
</script>

<section aria-labelledby="pick-up-again">
	<h2 id="pick-up-again" class="text-xl tracking-tight">Pick up again</h2>
	{#if items.length === 0}
		<p
			class="text-secondary border-base-content/15 mt-3 rounded-2xl border border-dashed px-5 py-4 text-sm"
		>
			Ideas you're exploring, planning or building show up here after a week without changes.
		</p>
	{:else}
		<p class="text-secondary mt-1 mb-4 text-sm">
			You haven't touched these in a while. Take the next step, or park them.
		</p>
		<ul class="grid gap-3 md:grid-cols-3 lg:grid-cols-1">
			{#each items as { idea, label }, i (idea.id)}
				<li
					style:--i={i}
					class="rise bg-base-200 flex min-w-0 flex-col gap-1 rounded-2xl px-5 py-4"
					data-testid="quiet-idea"
				>
					<div class="flex items-center gap-2.5">
						<span
							class="size-2.5 shrink-0 rounded-full"
							style:background-color={stageColor[idea.stage]}
							aria-hidden="true"
						></span>
						<a class="min-w-0 flex-1 truncate font-medium" href="/app/ideas/{idea.id}">
							{idea.title}
						</a>
					</div>
					<p class="text-secondary text-sm">{STAGE_LABELS[idea.stage]} · {label}</p>
					<div class="mt-2 flex flex-1 items-end justify-between gap-3">
						{#if nextStep(idea.steps)}
							<p class="min-w-0 self-center text-sm wrap-anywhere">
								<span class="text-secondary">Next:</span>
								{nextStep(idea.steps)?.text}
							</p>
						{:else}
							<a
								class="text-primary self-center text-sm"
								href="/app/ideas/{idea.id}#newStep"
								aria-label="Add a next step to {idea.title}"
							>
								Add a next step
							</a>
						{/if}
						<form
							method="POST"
							action={stageAction}
							class="shrink-0"
							{@attach (node) =>
								enhance(
									node,
									() =>
										async ({ update }) =>
											update({ reset: false })
								).destroy}
						>
							<input type="hidden" name="id" value={idea.id} />
							<input type="hidden" name="stage" value="parked" />
							<button
								class="btn btn-sm bg-base-100 rounded-full border-0 px-4"
								type="submit"
								aria-label="Park it: {idea.title}"
							>
								Park it
							</button>
						</form>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>
