<script lang="ts">
	import { onMount } from 'svelte';
	import { STAGES, STAGE_LABELS, type Stage } from '#lib/stages.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import StageTrack from './StageTrack.svelte';

	// One scene plays per step. A scene is a timeline of TICKS frames; each frame is TICK ms.
	const TICK = 110;
	const TICKS = 46;

	const steps = [
		{
			title: 'Capture it',
			text: 'Type an idea in the “Add an idea…” bar and press Enter. It lands in the Idea column.'
		},
		{
			title: 'Move it along',
			text: 'Use the stage menu on a card to move it from Idea to Exploring, Planned, Building and Shipped. Park anything on hold.'
		},
		{
			title: 'Keep it tidy',
			text: 'New ideas wait in the Inbox. Open one to add notes or file it under a project.'
		}
	];

	let step = $state(0);
	// Server-rendered, no-JS and reduced-motion pages show each scene's final frame.
	let t = $state(TICKS);
	let animate = $state(false);
	let autoplay = $state(true);
	let paused = $state(false);

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		animate = true;
		t = 0;
		const id = setInterval(() => {
			if (document.hidden) return;
			if (t < TICKS) {
				t += 1;
				return;
			}
			// Hovering or focusing the tour holds the current step; its scene keeps looping.
			if (autoplay && !paused) step = (step + 1) % steps.length;
			t = 0;
		}, TICK);
		return () => clearInterval(id);
	});

	function choose(i: number) {
		step = i;
		autoplay = false;
		if (animate) t = 0;
	}

	// Scene 1: typing an idea, then it drops into the Idea column.
	const TYPED = 'Podcast about maps';
	const typed = $derived(t < 25 ? TYPED.slice(0, Math.max(0, t - 4)) : '');
	const pressed = $derived(t >= 23 && t < 26);
	const added = $derived(t >= 25);

	// Scene 2: one card walks Idea → Shipped.
	const WALK = STAGES.slice(0, 5);
	const pos = $derived(Math.min(4, Math.floor(Math.max(0, t - 4) / 7)));
	const walkStage = $derived<Stage>(WALK[pos]);

	// Scene 3: a card leaves the Inbox for a project.
	const filed = $derived(t >= 12);
	const counted = $derived(t >= 20);
</script>

<div
	class="grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center"
	onmouseenter={() => (paused = true)}
	onmouseleave={() => (paused = false)}
	onfocusin={() => (paused = true)}
	onfocusout={() => (paused = false)}
	role="group"
	aria-label="How StackNote works"
>
	<div class="flex flex-col gap-1">
		{#each steps.map( (s, i) => ({ ...s, i, active: i === step }) ) as { title, text, i, active } (title)}
			<button
				type="button"
				class="rounded-2xl px-4 py-3 text-left transition-colors {active
					? 'bg-base-100'
					: 'hover:bg-base-100/60'}"
				aria-current={active ? 'step' : undefined}
				onclick={() => choose(i)}
			>
				<span class="flex items-center gap-3">
					<span
						aria-hidden="true"
						class="grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors {active
							? 'bg-primary text-primary-content'
							: 'bg-base-content/10 text-secondary'}"
					>
						{i + 1}
					</span>
					<span class="text-sm font-medium {active ? '' : 'text-secondary'}">{title}</span>
				</span>
				<span
					class="grid transition-[grid-template-rows,opacity] duration-300 {active
						? 'grid-rows-[1fr] opacity-100'
						: 'grid-rows-[0fr] opacity-0'}"
				>
					<span class="overflow-hidden">
						<span class="text-secondary block pt-1.5 pl-9 text-sm leading-snug">{text}</span>
						{#if animate && autoplay}
							<span
								class="bg-base-content/10 mt-3 ml-9 block h-0.5 overflow-hidden rounded-full"
								aria-hidden="true"
							>
								<span
									class="bg-primary block h-full rounded-full transition-[width] ease-linear"
									style:width="{active && autoplay ? (t / TICKS) * 100 : 0}%"
									style:transition-duration="{t === 0 ? 0 : TICK}ms"
								></span>
							</span>
						{/if}
					</span>
				</span>
			</button>
		{/each}
	</div>

	<!-- The scenes only illustrate the text beside them. -->
	<div
		class={[
			'scene bg-base-100 border-base-content/10 relative h-52 overflow-hidden rounded-2xl border p-4',
			animate && 'animate'
		]}
		aria-hidden="true"
	>
		{#key step}
			<div class="scene-in h-full">
				{#if step === 0}
					<div class="flex h-full flex-col gap-3">
						<div
							class="bg-base-200 flex h-9 items-center gap-2 rounded-full pr-1 pl-3 text-xs transition-shadow {pressed
								? 'ring-primary ring-2'
								: ''}"
						>
							<span class="text-primary text-base leading-none">+</span>
							<span class="min-w-0 flex-1 truncate">
								{#if typed}
									{typed}<i class="caret bg-base-content ml-px inline-block h-3 w-px align-middle"
									></i>
								{:else}
									<span class="text-secondary">Add an idea…</span>
								{/if}
							</span>
							<span
								class="bg-primary text-primary-content rounded-full px-3 py-1 text-[11px] font-semibold transition-transform {pressed
									? 'scale-90'
									: ''}"
							>
								Add
							</span>
						</div>
						<div class="grid flex-1 grid-cols-3 gap-2">
							{#each ['idea', 'exploring', 'planned'] as const as col (col)}
								<div class="border-base-content/10 rounded-xl border p-2">
									<p class="mb-2 flex items-center gap-1.5 text-[11px] font-semibold">
										<i class="size-1.5 rounded-full" style:background={stageColor[col]}></i>
										{STAGE_LABELS[col]}
									</p>
									{#if col === 'idea'}
										<div class="flex flex-col gap-1.5">
											{#if added}
												<div class="mini pop ring-primary ring-1">
													<p class="truncate">{TYPED}</p>
													<StageTrack stage="idea" />
												</div>
											{/if}
											<div class="mini opacity-60">
												<p class="truncate">Recipe app</p>
												<StageTrack stage="idea" />
											</div>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{:else if step === 1}
					<div class="relative grid h-full grid-cols-5 gap-1.5">
						{#each WALK as col, i (col)}
							<div
								class="rounded-xl border p-1.5 transition-colors duration-300 {i === pos
									? 'border-base-content/25 bg-base-200/60'
									: 'border-base-content/10'}"
							>
								<p class="flex items-center gap-1 truncate text-[10px] font-semibold">
									<i class="size-1.5 shrink-0 rounded-full" style:background={stageColor[col]}></i>
									<span class="truncate">{STAGE_LABELS[col]}</span>
								</p>
							</div>
						{/each}
						<div
							class="mini walker absolute top-8 ring-1 {walkStage === 'shipped' && t > 36
								? 'shipped'
								: ''}"
							style:left="calc({pos} * ((100% - 24px) / 5 + 6px) + 6px)"
							style:width="calc((100% - 24px) / 5 - 12px)"
							style:--ring={stageColor[walkStage]}
						>
							<p class="truncate">Teleprompter</p>
							<StageTrack stage={walkStage} />
							<p class="text-secondary flex items-center gap-0.5 truncate text-[9px]">
								{STAGE_LABELS[walkStage]}
								<svg viewBox="0 0 10 10" class="size-2">
									<path d="M2 4l3 3 3-3" fill="currentColor" />
								</svg>
							</p>
						</div>
					</div>
				{:else}
					<div class="relative grid h-full grid-cols-2 gap-3">
						<div class="border-base-content/10 rounded-xl border p-2.5">
							<p class="mb-2 flex items-center gap-1.5 text-[11px] font-semibold">
								<svg
									viewBox="0 0 24 24"
									class="size-3.5"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linejoin="round"
								>
									<path d="M22 12h-6l-2 3h-4l-2-3H2" />
									<path
										d="M5.5 5.5 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.5A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.5z"
									/>
								</svg>
								Inbox
							</p>
							<div class="inbox-list flex flex-col gap-1.5 {filed ? 'pt-0' : 'pt-[50px]'}">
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
								<p class="flex items-center gap-1.5 text-[11px] font-semibold">
									<svg
										viewBox="0 0 24 24"
										class="size-3.5"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linejoin="round"
									>
										<path
											d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
										/>
									</svg>
									Side projects
									<span class="text-secondary ml-auto tabular-nums">{counted ? 3 : 2}</span>
								</p>
							</div>
							<div class="border-base-content/10 rounded-xl border p-2.5 opacity-60">
								<p class="flex items-center gap-1.5 text-[11px] font-semibold">
									<svg
										viewBox="0 0 24 24"
										class="size-3.5"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linejoin="round"
									>
										<path
											d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
										/>
									</svg>
									Work
									<span class="text-secondary ml-auto tabular-nums">5</span>
								</p>
							</div>
						</div>
						<div
							class="mini filer absolute ring-1 {filed ? 'filed' : ''}"
							style:width="calc(50% - 26px)"
						>
							<p class="truncate">Podcast about maps</p>
							<p class="text-secondary truncate text-[9px]">{filed ? 'Side projects' : 'Inbox'}</p>
						</div>
					</div>
				{/if}
			</div>
		{/key}
	</div>
</div>

<style>
	.mini {
		background: var(--card-surface);
		border: 1px solid color-mix(in oklab, currentColor 10%, transparent);
		border-radius: 0.6rem;
		padding: 0.4rem 0.5rem;
		font-size: 11px;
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
		left: 10px;
		top: 34px;
		box-shadow: 0 10px 20px -10px rgb(0 0 0 / 0.35);
	}
	.filer.filed {
		left: calc(50% + 16px);
		top: 28px;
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
