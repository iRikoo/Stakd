<script lang="ts">
	import { onMount } from 'svelte';
	import { STAGES, STAGE_LABELS, type Stage } from '#lib/stages.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import type { FirstStep } from '#lib/guide.ts';
	import Icon from '#lib/components/Icon.svelte';
	import StageTrack from '#lib/components/StageTrack.svelte';

	// A looping animation of one first step. It only illustrates the text beside it.
	let {
		scene,
		onprogress,
		onend
	}: {
		scene: FirstStep;
		/** How far along the scene is, from 0 to 1. Not called when motion is off. */
		onprogress?: (part: number) => void;
		/** Runs before the scene starts over. */
		onend?: () => void;
	} = $props();

	// A scene is a timeline of TICKS frames; each frame is TICK ms.
	const TICK = 110;
	const TICKS = 46;

	// Server-rendered, no-JS and reduced-motion pages show the final frame.
	let t = $state(TICKS);
	let animate = $state(false);

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		animate = true;
		t = 0;
		onprogress?.(0);
		const id = setInterval(() => {
			if (document.hidden) return;
			if (t < TICKS) t += 1;
			else {
				onend?.();
				t = 0;
			}
			onprogress?.(t / TICKS);
		}, TICK);
		return () => clearInterval(id);
	});

	// Add: typing an idea, then it drops into the Idea column.
	const TYPED = 'Podcast about maps';
	const typed = $derived(t < 25 ? TYPED.slice(0, Math.max(0, t - 4)) : '');
	const pressed = $derived(t >= 23 && t < 26);
	const added = $derived(t >= 25);

	// Move: one card walks Idea → Shipped.
	const WALK = STAGES.slice(0, 5);
	const pos = $derived(Math.min(4, Math.floor(Math.max(0, t - 4) / 7)));
	const walkStage = $derived<Stage>(WALK[pos]);

	// Step: a next step is written on the card, then ticked off.
	const STEP = 'Record a test episode';
	const stepTyped = $derived(STEP.slice(0, Math.max(0, t - 7)));
	const stepSaved = $derived(t >= 30);
	const ticked = $derived(t >= 39);

	// Project: a card leaves the Inbox for a project.
	const filed = $derived(t >= 12);
	const counted = $derived(t >= 20);
</script>

<div
	class={[
		'bg-base-100 border-base-content/10 relative h-52 overflow-hidden rounded-2xl border p-4',
		animate && 'animate'
	]}
	aria-hidden="true"
>
	<div class="scene-in h-full">
		{#if scene === 'add'}
			<div class="flex h-full flex-col gap-3">
				<div
					class="bg-base-200 flex h-9 items-center gap-2 rounded-full pr-1 pl-3 text-xs transition-shadow {pressed
						? 'ring-primary ring-2'
						: ''}"
				>
					<span class="text-primary text-base leading-none">+</span>
					<span class="min-w-0 flex-1 truncate">
						{#if typed}
							{typed}<i class="caret bg-base-content ml-px inline-block h-3 w-px align-middle"></i>
						{:else}
							<span class="text-secondary">Add an idea…</span>
						{/if}
					</span>
					<span
						class="bg-primary text-primary-content rounded-full px-3 py-1 text-[0.6875rem] font-semibold transition-transform {pressed
							? 'scale-90'
							: ''}"
					>
						Add
					</span>
				</div>
				<div class="grid flex-1 grid-cols-3 gap-2">
					{#each ['idea', 'exploring', 'planned'] as const as col (col)}
						<div class="border-base-content/10 rounded-xl border p-2">
							<p class="mb-2 flex items-center gap-1.5 text-[0.6875rem] font-semibold">
								<i class="size-1.5 rounded-full" style:background={stageColor[col]}></i>
								{STAGE_LABELS[col]}
							</p>
							{#if col === 'idea'}
								<div class="flex flex-col gap-1.5">
									{#if added}
										<div class="mini pop ring-primary ring-1">
											<p class="truncate">{TYPED}</p>
											<StageTrack stage="idea" animate />
										</div>
									{/if}
									<div class="mini opacity-60">
										<p class="truncate">Recipe app</p>
										<StageTrack stage="idea" animate />
									</div>
								</div>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{:else if scene === 'move'}
			<div class="relative grid h-full grid-cols-5 gap-1.5">
				{#each WALK as col, i (col)}
					<div
						class="rounded-xl border p-1.5 transition-colors duration-300 {i === pos
							? 'border-base-content/25 bg-base-200/60'
							: 'border-base-content/10'}"
					>
						<p class="flex items-center gap-1 truncate text-[0.625rem] font-semibold">
							<i class="size-1.5 shrink-0 rounded-full" style:background={stageColor[col]}></i>
							<span class="truncate">{STAGE_LABELS[col]}</span>
						</p>
					</div>
				{/each}
				<div
					class="mini walker absolute top-8 ring-1 {walkStage === 'shipped' && t > 36
						? 'shipped'
						: ''}"
					style:left="calc({pos} * ((100% - 1.5rem) / 5 + 0.375rem) + 0.375rem)"
					style:width="calc((100% - 1.5rem) / 5 - 0.75rem)"
					style:--ring={stageColor[walkStage]}
				>
					<p class="truncate">Teleprompter</p>
					<StageTrack stage={walkStage} animate />
					<p class="text-secondary flex items-center gap-0.5 truncate text-[0.5625rem]">
						{STAGE_LABELS[walkStage]}
						<svg viewBox="0 0 10 10" class="size-2">
							<path d="M2 4l3 3 3-3" fill="currentColor" />
						</svg>
					</p>
				</div>
			</div>
		{:else if scene === 'step'}
			<div class="flex h-full items-center justify-center">
				<div class="mini w-full max-w-60 !gap-2 !p-3">
					<p class="truncate">Podcast about maps</p>
					{#if stepSaved}
						<p class="pop flex items-center gap-1.5 font-normal">
							<span
								class="grid size-3.5 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-300 {ticked
									? 'border-primary bg-primary text-primary-content'
									: 'border-secondary text-transparent'}"
							>
								<Icon name="check" class="size-2" stroke={4} />
							</span>
							<span class="truncate {ticked ? 'text-secondary line-through' : ''}">
								{STEP}
							</span>
						</p>
					{:else if t >= 6}
						<p
							class="bg-base-content/5 ring-primary flex h-6 items-center rounded-md px-1.5 font-normal ring-2"
						>
							{stepTyped}<i class="caret bg-base-content ml-px inline-block h-3 w-px align-middle"
							></i>
						</p>
					{:else}
						<p class="text-primary font-normal">Add a next step</p>
					{/if}
					<StageTrack stage="building" animate />
					<p class="text-secondary text-[0.5625rem]">{STAGE_LABELS.building}</p>
				</div>
			</div>
		{:else}
			<div class="relative grid h-full grid-cols-2 gap-3">
				<div class="border-base-content/10 rounded-xl border p-2.5">
					<p class="mb-2 flex items-center gap-1.5 text-[0.6875rem] font-semibold">
						<Icon name="inbox" class="size-3.5" />
						Inbox
					</p>
					<div class="inbox-list flex flex-col gap-1.5 {filed ? 'pt-0' : 'pt-[3.125rem]'}">
						<div class="mini opacity-60"><p class="truncate">Garden planner</p></div>
						<div class="mini opacity-60"><p class="truncate">Trip budget</p></div>
					</div>
				</div>
				<div class="flex flex-col gap-2">
					<div
						class="folder border-base-content/10 rounded-xl border p-2.5 transition-colors duration-300 {counted
							? 'bump border-primary/50'
							: ''}"
					>
						<p class="flex items-center gap-1.5 text-[0.6875rem] font-semibold">
							<Icon name="folder" class="size-3.5" />
							Side projects
							<span class="text-secondary ml-auto tabular-nums">{counted ? 3 : 2}</span>
						</p>
					</div>
					<div class="border-base-content/10 rounded-xl border p-2.5 opacity-60">
						<p class="flex items-center gap-1.5 text-[0.6875rem] font-semibold">
							<Icon name="folder" class="size-3.5" />
							Work
							<span class="text-secondary ml-auto tabular-nums">5</span>
						</p>
					</div>
				</div>
				<div
					class="mini filer absolute ring-1 {filed ? 'filed' : ''}"
					style:width="calc(50% - 1.625rem)"
				>
					<p class="truncate">Podcast about maps</p>
					<p class="text-secondary truncate text-[0.5625rem]">
						{filed ? 'Side projects' : 'Inbox'}
					</p>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.mini {
		background: var(--card-surface);
		border: 1px solid color-mix(in oklab, currentColor 10%, transparent);
		border-radius: 0.6rem;
		padding: 0.4rem 0.5rem;
		font-size: 0.6875rem;
		font-weight: 500;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		--tw-ring-color: var(--color-primary);
	}
	.walker {
		--tw-ring-color: var(--ring);
		box-shadow: 0 10px 20px -10px rgb(0 0 0 / 0.35);
	}
	.animate .walker {
		transition: left 0.55s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.walker.shipped {
		animation: ship 0.8s ease-out;
	}
	/* The filed card starts on top of the Inbox list and glides into the first project. */
	.filer {
		left: 0.625rem;
		top: 2.125rem;
		box-shadow: 0 10px 20px -10px rgb(0 0 0 / 0.35);
	}
	.filer.filed {
		left: calc(50% + 1rem);
		top: 1.75rem;
		opacity: 0;
		transform: scale(0.85);
	}
	.animate .filer {
		transition:
			left 0.7s cubic-bezier(0.22, 1, 0.36, 1),
			top 0.7s cubic-bezier(0.22, 1, 0.36, 1),
			transform 0.7s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.25s ease-in 0.55s;
	}
	.animate .inbox-list {
		transition: padding 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.45s;
	}
	.animate .bump {
		animation: bump 0.4s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.animate .pop {
		animation: pop 0.45s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.animate .scene-in {
		animation: scene-in 0.35s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.animate .caret {
		animation: blink 1s steps(1) infinite;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(-10px) scale(0.96);
		}
	}
	@keyframes scene-in {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	@keyframes bump {
		50% {
			transform: scale(1.04);
		}
	}
	@keyframes ship {
		from {
			box-shadow: 0 0 0 0 color-mix(in oklab, var(--ring) 60%, transparent);
		}
		to {
			box-shadow: 0 0 0 10px transparent;
		}
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
