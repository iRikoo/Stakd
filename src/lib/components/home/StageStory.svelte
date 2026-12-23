<script lang="ts">
	import { stageColor } from '#lib/stage-colors.ts';
	import type { Stage } from '#lib/stages.ts';
	import { stages } from './sample-ideas.ts';
	import StageTrack from '#lib/components/StageTrack.svelte';

	// One idea, followed through every stage: what the stage means, and what its note says by then.
	const story: Record<Stage, { means: string; note: string }> = {
		idea: {
			means: 'Just captured. A title is enough to start.',
			note: 'Splitting costs after a trip is always a mess. Could one page fix it?'
		},
		exploring: {
			means: 'You’re looking into it: research, sketches, asking around.',
			note: 'Tried four apps. None of them handle two currencies well.'
		},
		planned: {
			means: 'Worth doing, and you know roughly what it takes.',
			note: 'First version: one trip, shared costs, two currencies. Nothing else.'
		},
		building: {
			means: 'Work has started.',
			note: 'Shared costs are working. Exchange rates are next.'
		},
		shipped: {
			means: 'Done and out in the world.',
			note: 'Used it for the Lisbon trip. Two friends have asked for a copy.'
		},
		parked: {
			means: 'On hold. Not dead, just not now.',
			note: 'No trips planned this year. Pick it up again before summer.'
		}
	};

	let current = $state<Stage>('building');
	const reached = $derived(stages.findIndex((s) => s.id === current));
	const label = $derived(stages[reached].label);
</script>

<section id="how-it-works" class="mx-auto max-w-[70rem] scroll-mt-20 px-6 pb-24 sm:pb-32">
	<h2
		class="max-w-[18ch] text-[clamp(2rem,5vw,3.5rem)] leading-[1.07] font-semibold tracking-[-0.03em] text-balance"
	>
		Follow one idea through six stages
	</h2>
	<p
		class="text-secondary mt-4 max-w-[30em] text-[clamp(1.1875rem,2.2vw,1.5rem)] leading-[1.3] tracking-[-0.01em]"
	>
		Pick a stage to see where a trip budget planner stands, and what its note says by then.
	</p>

	<!-- Native radios: one tab stop, arrow keys move between stages. -->
	<fieldset class="-mx-2 mt-10 grid grid-cols-6 sm:mx-0 sm:mt-12 sm:gap-1.5">
		<legend class="sr-only">Stage</legend>
		{#each stages as s, i (s.id)}
			<label class="stage cursor-pointer rounded-lg px-0.5 py-3 sm:px-0">
				<input class="sr-only" type="radio" name="stage" value={s.id} bind:group={current} />
				<span
					class="bar block h-2 rounded-full sm:h-3"
					style:background={i <= reached
						? stageColor[s.id]
						: 'color-mix(in oklab, currentColor 12%, transparent)'}
				></span>
				<span
					class={[
						'name mt-3 block text-center text-[0.6875rem] transition-colors sm:text-left sm:text-[1.0625rem]',
						s.id === current ? 'font-semibold' : 'text-secondary'
					]}
				>
					{s.label}
				</span>
			</label>
		{/each}
	</fieldset>

	<div
		class="bg-base-200 mt-4 grid items-center gap-8 rounded-[1.75rem] p-6 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14"
		aria-live="polite"
	>
		{#key current}
			<div class="fresh min-h-[7rem] lg:min-h-0">
				<h3 class="text-[clamp(1.75rem,3.6vw,2.5rem)] leading-[1.1] tracking-[-0.025em]">
					{label}
				</h3>
				<p class="text-secondary mt-3 max-w-[22em] text-[1.1875rem] leading-[1.4]">
					{story[current].means}
				</p>
			</div>
		{/key}
		<div class="idea rounded-2xl p-6 sm:p-7">
			<p class="text-[1.1875rem] leading-snug font-semibold tracking-[-0.01em]">
				Budget planner for trips
			</p>
			{#key current}
				<p
					class="fresh text-secondary mt-2 min-h-[4.5em] text-[1.0625rem] leading-normal sm:min-h-[3em]"
				>
					{story[current].note}
				</p>
			{/key}
			<div class="mt-6"><StageTrack stage={current} size="lg" /></div>
		</div>
	</div>
</section>

<style>
	.idea {
		background: light-dark(#fff, var(--color-base-300));
		box-shadow:
			0 0 0 1px color-mix(in oklab, var(--color-base-content) 6%, transparent),
			0 16px 32px -20px rgb(0 0 0 / 0.25);
	}
	.bar {
		transition:
			background-color 0.3s ease,
			scale 0.2s ease;
	}
	.stage:hover .bar {
		scale: 1 1.35;
	}
	.stage:hover .name {
		color: var(--color-base-content);
	}
	.stage:has(:focus-visible) {
		outline: 2px solid var(--color-primary);
		outline-offset: 2px;
	}
	@media (prefers-reduced-motion: no-preference) {
		.fresh {
			animation: swap 0.3s ease-out;
		}
	}
	@keyframes swap {
		from {
			opacity: 0;
		}
	}
</style>
