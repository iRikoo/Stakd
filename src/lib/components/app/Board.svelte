<script lang="ts">
	import { enhance } from '$app/forms';
	import { flip } from 'svelte/animate';
	import { onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { crossfade } from 'svelte/transition';
	import { page } from '$app/state';
	import { STAGES, STAGE_LABELS, type Stage } from '#lib/stages.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import { actionHref } from '#lib/view-query.ts';
	import BoardCard from './BoardCard.svelte';
	import type { Idea } from '#lib/types.ts';

	let {
		ideas,
		projectNames = new Map<string, string>(),
		showProject = true
	}: { ideas: Idea[]; projectNames?: Map<string, string>; showProject?: boolean } = $props();

	// Cards rise in on first load only; a card that moves to Shipped gets a short ring pulse.
	let firstLoad = $state(true);
	onMount(() => {
		const t = setTimeout(() => (firstLoad = false), 1000);
		return () => clearTimeout(t);
	});

	let pulsing = $state<Set<string>>(new Set());
	const lastStage = new Map<string, string>();
	$effect(() => {
		for (const idea of ideas) {
			const before = lastStage.get(idea.id);
			if (before !== undefined && before !== 'shipped' && idea.stage === 'shipped') {
				pulsing = new Set(pulsing).add(idea.id);
				const id = idea.id;
				setTimeout(() => {
					const next = new Set(pulsing);
					next.delete(id);
					pulsing = next;
				}, 700);
			}
			lastStage.set(idea.id, idea.stage);
		}
	});

	const stageAction = $derived(actionHref(page.url, 'stage'));
	// Dragging a card to another column does the same as its stage menu, which stays the way to
	// do it by keyboard or touch.
	let dragged = $state<Idea | null>(null);
	let over = $state<Stage | null>(null);
	let moving = $state<string | null>(null);
	let moveForm: HTMLFormElement;
	const droppable = (stage: Stage) => dragged !== null && dragged.stage !== stage;

	function dragStart(e: DragEvent, idea: Idea) {
		const card = e.currentTarget as HTMLElement;
		// While a next step is being typed, the mouse should select text instead.
		if (!e.dataTransfer || card.querySelector('input:focus')) {
			e.preventDefault();
			return;
		}
		e.dataTransfer.effectAllowed = 'move';
		e.dataTransfer.setData('text/plain', idea.title);
		dragged = idea;
	}

	// Runs on enter as well as over, so a quick drop right after entering a column still counts.
	function dragOver(e: DragEvent, stage: Stage) {
		if (!dragged) return;
		over = droppable(stage) ? stage : null;
		if (over) e.preventDefault();
	}

	function dragOutside(e: DragEvent) {
		if (over && !(e.target as Element).closest?.('[data-column]')) over = null;
	}

	function dragEnd() {
		dragged = null;
		over = null;
	}

	function drop(e: DragEvent, stage: Stage) {
		if (!dragged || !droppable(stage)) return;
		e.preventDefault();
		(moveForm.elements.namedItem('id') as HTMLInputElement).value = dragged.id;
		(moveForm.elements.namedItem('stage') as HTMLInputElement).value = stage;
		moveForm.requestSubmit();
		dragEnd();
	}

	const columns = $derived(
		STAGES.map((stage) => ({ stage, items: ideas.filter((i) => i.stage === stage) }))
	);

	// Cards glide to their new column when the stage changes; reduced motion (read live) turns it off.
	const reduced = new MediaQuery('prefers-reduced-motion: reduce');
	const duration = $derived(reduced.current ? 0 : 260);
	const [send, receive] = crossfade({ duration: () => (reduced.current ? 0 : 260) });
</script>

<svelte:window ondragover={dragOutside} />

<form
	bind:this={moveForm}
	method="POST"
	action={stageAction}
	hidden
	{@attach (node) =>
		enhance(node, ({ formData }) => {
			const id = String(formData.get('id'));
			moving = id;
			return async ({ update }) => {
				await update({ reset: false });
				if (moving === id) moving = null;
			};
		}).destroy}
>
	<input type="hidden" name="id" />
	<input type="hidden" name="stage" />
</form>

<div
	class="grid snap-x auto-cols-[260px] grid-flow-col gap-3 overflow-x-auto pb-2 md:grid-flow-row md:auto-cols-auto md:grid-cols-3 md:overflow-x-visible lg:grid-cols-6"
	data-testid="board-strip"
>
	{#each columns as col, c (col.stage)}
		<section
			style:--i={c}
			class="rise snap-start rounded-2xl border p-3 transition-colors {over === col.stage
				? 'border-primary bg-primary/10'
				: 'bg-base-200/60 border-base-content/10'}"
			ondragover={(e) => dragOver(e, col.stage)}
			ondragenter={(e) => dragOver(e, col.stage)}
			data-column
			ondrop={(e) => drop(e, col.stage)}
			aria-labelledby="col-{col.stage}"
		>
			<div class="mb-2.5 flex items-center gap-2 px-1">
				<span
					class="size-2.5 shrink-0 rounded-full {col.stage === 'parked'
						? 'opacity-60'
						: ''} {col.stage === 'building' && col.items.length ? 'dot-live' : ''}"
					style:background-color={stageColor[col.stage]}
					style:color={stageColor[col.stage]}
					aria-hidden="true"
				></span>
				<h2 id="col-{col.stage}" class="text-sm font-semibold">{STAGE_LABELS[col.stage]}</h2>
				{#key col.items.length}
					<span
						class="text-secondary pop ml-auto text-xs tabular-nums"
						data-testid="count-{col.stage}"
					>
						{col.items.length}
					</span>
				{/key}
			</div>
			{#if col.items.length === 0}
				<p
					class="fade-in text-secondary border-base-content/15 rounded-xl border border-dashed px-3 py-4 text-center text-[13px]"
				>
					Nothing here
				</p>
			{:else}
				<ul class="flex flex-col gap-2 {col.stage === 'parked' ? 'opacity-70' : ''}">
					{#each col.items as idea, i (idea.id)}
						<li
							draggable="true"
							ondragstart={(e) => dragStart(e, idea)}
							ondragend={dragEnd}
							class="transition-opacity lg:cursor-grab {dragged?.id === idea.id ||
							moving === idea.id
								? 'opacity-40'
								: ''}"
							in:receive={{ key: idea.id }}
							out:send={{ key: idea.id }}
							animate:flip={{ duration }}
						>
							<div class={firstLoad ? 'card-in' : ''} style:--i={i} style:--c={c}>
								<BoardCard
									pulse={pulsing.has(idea.id)}
									{idea}
									projectName={showProject
										? idea.projectId
											? (projectNames.get(idea.projectId) ?? null)
											: null
										: undefined}
									{stageAction}
								/>
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</div>
