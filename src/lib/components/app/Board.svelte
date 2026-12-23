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
	// Dragging a card does the same as its stage and move menus, which stay the way to do it by
	// keyboard or touch.
	let dragged = $state<Idea | null>(null);
	/** Where the dragged card would land: how many of the column's other cards stay above it. */
	let over = $state<{ stage: Stage; index: number } | null>(null);
	let moving = $state<string | null>(null);
	let moveForm: HTMLFormElement;
	const inColumn = (stage: Stage) => ideas.filter((i) => i.stage === stage);
	const others = (stage: Stage) => inColumn(stage).filter((i) => i.id !== dragged?.id);

	/** The place under the pointer, or null when the card is already there. */
	function placeAt(e: DragEvent, stage: Stage) {
		if (!dragged) return null;
		const cards = [...(e.currentTarget as Element).querySelectorAll<HTMLElement>('[data-card]')];
		const index = cards.filter((card) => {
			const { top, height } = card.getBoundingClientRect();
			return card.dataset.card !== dragged?.id && top + height / 2 < e.clientY;
		}).length;
		const same =
			dragged.stage === stage && inColumn(stage).findIndex((i) => i.id === dragged?.id) === index;
		return same ? null : { stage, index };
	}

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

	/** The side of this card to draw the drop line on, if any. Only the last card has one below. */
	function lineAt(idea: Idea): 'above' | 'below' | null {
		if (over?.stage !== idea.stage || idea.id === dragged?.id) return null;
		const rest = others(idea.stage);
		const index = rest.findIndex((i) => i.id === idea.id);
		if (index === over.index) return 'above';
		return index === rest.length - 1 && over.index === rest.length ? 'below' : null;
	}

	// Runs on enter as well as over, so a quick drop right after entering a column still counts.
	function dragOver(e: DragEvent, stage: Stage) {
		if (!dragged) return;
		over = placeAt(e, stage);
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
		const to = placeAt(e, stage);
		if (!dragged || !to) return;
		e.preventDefault();
		const rest = others(stage);
		const above = rest[to.index - 1];
		const fields = {
			id: dragged.id,
			stage,
			after: above?.id ?? '',
			before: above ? '' : (rest[0]?.id ?? '')
		};
		for (const [name, value] of Object.entries(fields)) {
			(moveForm.elements.namedItem(name) as HTMLInputElement).value = value;
		}
		moveForm.requestSubmit();
		dragEnd();
	}

	const columns = $derived(STAGES.map((stage) => ({ stage, items: inColumn(stage) })));

	// Cards glide to their new column when the stage changes; reduced motion (read live) turns it off.
	const reduced = new MediaQuery('prefers-reduced-motion: reduce');
	const duration = $derived(reduced.current ? 0 : 260);
	const [send, receive] = crossfade({ duration: () => (reduced.current ? 0 : 260) });
</script>

<svelte:window ondragover={dragOutside} />

<form
	bind:this={moveForm}
	method="POST"
	action={actionHref(page.url, 'move')}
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
	<input type="hidden" name="before" />
	<input type="hidden" name="after" />
</form>

<div
	class="grid snap-x auto-cols-[260px] grid-flow-col gap-3 overflow-x-auto pb-2 md:grid-flow-row md:auto-cols-auto md:grid-cols-3 md:overflow-x-visible lg:grid-cols-6"
	data-testid="board-strip"
>
	{#each columns as col, c (col.stage)}
		<section
			style:--i={c}
			class="rise snap-start rounded-2xl border p-3 transition-colors {over?.stage === col.stage &&
			dragged?.stage !== col.stage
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
							data-card={idea.id}
							draggable="true"
							ondragstart={(e) => dragStart(e, idea)}
							ondragend={dragEnd}
							class="relative transition-opacity lg:cursor-grab {dragged?.id === idea.id ||
							moving === idea.id
								? 'opacity-40'
								: ''}"
							in:receive={{ key: idea.id }}
							out:send={{ key: idea.id }}
							animate:flip={{ duration }}
						>
							{#if lineAt(idea)}
								<span
									class="bg-primary pointer-events-none absolute inset-x-1 z-10 h-0.5 rounded-full {lineAt(
										idea
									) === 'above'
										? '-top-[5px]'
										: '-bottom-[5px]'}"
									data-testid="drop-line"
								></span>
							{/if}
							<div class={firstLoad ? 'card-in' : ''} style:--i={i} style:--c={c}>
								<BoardCard
									pulse={pulsing.has(idea.id)}
									{idea}
									column={col.items}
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
