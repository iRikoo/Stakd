<script lang="ts">
	import { flip } from 'svelte/animate';
	import { crossfade } from 'svelte/transition';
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

	// Cards glide to their new column when the stage changes; reduced motion turns it off.
	const reduced =
		typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const duration = reduced ? 0 : 260;
	const [send, receive] = crossfade({ duration });
</script>

<div
	class="grid snap-x auto-cols-[260px] grid-flow-col gap-3 overflow-x-auto pb-2 md:grid-flow-row md:auto-cols-auto md:grid-cols-6 md:overflow-x-visible"
	data-testid="board-strip"
>
	{#each columns as col (col.stage)}
		<section
			class="snap-start rounded-2xl p-2.5"
			style:background-color="color-mix(in oklab, {stageColor[col.stage]} 7%, transparent)"
			aria-labelledby="col-{col.stage}"
		>
			<div class="mb-2.5 flex items-center gap-2 px-1">
				<span
					class="size-2.5 shrink-0 rounded-full {col.stage === 'parked' ? 'opacity-60' : ''}"
					style:background-color={stageColor[col.stage]}
					aria-hidden="true"
				></span>
				<h2 id="col-{col.stage}" class="text-sm font-semibold">{STAGE_LABELS[col.stage]}</h2>
				<span
					class="bg-base-100/70 text-secondary ml-auto rounded-full px-2 py-0.5 text-xs tabular-nums"
					data-testid="count-{col.stage}">{col.items.length}</span
				>
			</div>
			{#if col.items.length === 0}
				<p
					class="text-secondary border-base-300 rounded-xl border border-dashed px-3 py-5 text-center text-sm"
				>
					Nothing here
				</p>
			{:else}
				<ul class="flex flex-col gap-2 {col.stage === 'parked' ? 'opacity-70' : ''}">
					{#each col.items as idea (idea.id)}
						<li
							in:receive={{ key: idea.id }}
							out:send={{ key: idea.id }}
							animate:flip={{ duration }}
						>
							<BoardCard
								{idea}
								projectName={showProject
									? idea.projectId
										? (projectNames.get(idea.projectId) ?? null)
										: null
									: undefined}
								{stageAction}
							/>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</div>
