<script lang="ts">
	import { enhance } from '$app/forms';
	import { nextStep } from '#lib/steps.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import { STAGE_LABELS } from '#lib/stages.ts';
	import BoardList from './BoardList.svelte';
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

<BoardList
	id="pick-up-again"
	title="Pick up again"
	subtitle="Quiet for a week or more. Take the next step, or park them."
	hint={items.length === 0
		? "Ideas you're exploring, planning or building show up here after a week without changes."
		: undefined}
>
	{#each items as { idea, label } (idea.id)}
		<li class="flex items-center gap-3 py-3.5" data-testid="quiet-idea">
			<!-- As wide as a tick box, so the text lines up with the Next steps list. -->
			<span class="grid w-[18px] shrink-0 place-items-center self-start pt-1.5" aria-hidden="true">
				<span class="size-2.5 rounded-full" style:background-color={stageColor[idea.stage]}></span>
			</span>
			<div class="min-w-0 flex-1">
				<a
					class="hover:text-primary block text-[15px] leading-snug wrap-anywhere transition-colors"
					href="/app/ideas/{idea.id}"
				>
					{idea.title}
				</a>
				<p class="text-secondary mt-0.5 text-sm">{STAGE_LABELS[idea.stage]} · {label}</p>
				{#if nextStep(idea.steps)}
					<p class="mt-0.5 text-sm wrap-anywhere">
						<span class="text-secondary">Next:</span>
						{nextStep(idea.steps)?.text}
					</p>
				{:else}
					<a
						class="text-primary mt-0.5 inline-block text-sm"
						href="/app/ideas/{idea.id}#newStep"
						aria-label="Add a next step to {idea.title}"
					>
						Add a next step
					</a>
				{/if}
			</div>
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
		</li>
	{/each}
</BoardList>
