<script lang="ts">
	import { page } from '$app/state';
	import { STAGES, STAGE_LABELS } from '#lib/stages.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import { actionHref } from '#lib/view-query.ts';
	import BoardCard from './BoardCard.svelte';
	import type { Idea } from '#lib/types.ts';

	let {
		ideas,
		projectNames = new Map<string, string>(),
		showProject = true
	}: { ideas: Idea[]; projectNames?: Map<string, string>; showProject?: boolean } = $props();

	const stageAction = $derived(actionHref(page.url, 'stage'));
	const columns = $derived(
		STAGES.map((stage) => ({ stage, items: ideas.filter((i) => i.stage === stage) }))
	);
</script>

<div
	class="grid snap-x auto-cols-[260px] grid-flow-col gap-3 overflow-x-auto pb-2 md:grid-flow-row md:auto-cols-auto md:grid-cols-6 md:overflow-x-visible"
	data-testid="board-strip"
>
	{#each columns as col (col.stage)}
		<section
			class="snap-start {col.stage === 'parked' ? 'opacity-60' : ''}"
			aria-labelledby="col-{col.stage}"
		>
			<div class="mb-2.5 flex items-center gap-2 px-1">
				<span
					class="size-2.5 shrink-0 rounded-full"
					style:background-color={stageColor[col.stage]}
					aria-hidden="true"
				></span>
				<h2 id="col-{col.stage}" class="text-sm font-semibold">{STAGE_LABELS[col.stage]}</h2>
				<span class="text-secondary ml-auto text-xs" data-testid="count-{col.stage}"
					>{col.items.length}</span
				>
			</div>
			{#if col.items.length === 0}
				<p class="text-secondary px-1 text-sm">Nothing here</p>
			{:else}
				<ul class="flex flex-col gap-2">
					{#each col.items as idea (idea.id)}
						<BoardCard
							{idea}
							projectName={showProject
								? idea.projectId
									? (projectNames.get(idea.projectId) ?? null)
									: null
								: undefined}
							{stageAction}
						/>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</div>
