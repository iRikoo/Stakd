<script lang="ts">
	import { type Stage, sampleIdeas, stages } from './sample-ideas';
	import { stageColor } from '#lib/stage-colors.ts';
	import { inview } from '#lib/inview.ts';
	import StageTrack from './StageTrack.svelte';

	// When the board scrolls into view, this card glides from Planned into Building.
	const MOVING = 'Budget planner for trips';

	const ideasFor = (id: Stage) => sampleIdeas.filter((i) => i.stage === id);
</script>

<!-- Decorative preview: exposed as a single labelled image, inner content hidden. -->
<section id="how-it-works" class="mx-auto max-w-[1120px] scroll-mt-8 px-6 pb-24 sm:pb-32">
	<div
		class="window bg-base-200 border-base-content/10 overflow-hidden rounded-[20px] border"
		role="img"
		aria-label="Preview of the idea board, with one idea moving from Planned to Building"
		{@attach inview}
	>
		<div aria-hidden="true" class="border-base-content/10 flex h-12 items-center gap-2 border-b px-4">
			<span class="bg-base-300 size-3 rounded-full"></span>
			<span class="bg-base-300 size-3 rounded-full"></span>
			<span class="bg-base-300 size-3 rounded-full"></span>
			<span class="ml-3 text-[13px] font-semibold">Board</span>
			<span class="text-secondary ml-2 hidden text-xs tabular-nums sm:inline"
				>12 ideas · 1 building · 2 shipped</span
			>
		</div>
		<div
			aria-hidden="true"
			class="grid grid-cols-2 items-start gap-3 p-4 sm:grid-cols-3 md:grid-cols-6"
		>
			{#each stages as stage, n (stage.id)}
				<!-- Planned and Building always show, so the moving card is visible on phones. -->
				<div class={n === 2 || n === 3 ? '' : n === 1 ? 'hidden sm:block' : 'hidden md:block'}>
					<div class="text-secondary mb-3 flex items-center gap-2 px-1 text-xs font-semibold">
						<i class="size-2 rounded-full" style:background={stageColor[stage.id]}></i>
						{stage.label}
						<span class="ml-auto font-medium tabular-nums">{ideasFor(stage.id).length}</span>
					</div>
					<div class="flex flex-col gap-2 {stage.id === 'parked' ? 'opacity-60' : ''}">
						{#if stage.id === 'planned'}
							<div class="slot border-base-content/15 h-[76px] rounded-xl border border-dashed"></div>
						{/if}
						{#each ideasFor(stage.id) as idea, j (idea.title)}
							<div
								class={['note bg-base-300 rounded-xl p-3', idea.title === MOVING && 'moving']}
								style="--d:{n * 60 + j * 50}ms"
							>
								<p class="text-[13px] leading-[1.35] font-medium">{idea.title}</p>
								<p class="text-base-content/70 mt-1 text-[11px]">{idea.meta}</p>
								<div class="mt-3"><StageTrack stage={idea.stage} /></div>
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.window {
		box-shadow: 0 24px 48px -24px rgb(0 0 0 / 0.2);
	}
	/* The window rises and settles, then its cards drop in column by column. */
	.window:global([data-pending]) {
		opacity: 0;
		transform: translateY(24px) scale(0.98);
	}
	.window:global([data-inview]) {
		animation: settle 0.7s cubic-bezier(0.22, 1, 0.36, 1) backwards;
	}
	.window:global([data-pending]) .note:not(.moving) {
		opacity: 0;
	}
	.window:global([data-inview]) .note:not(.moving) {
		animation: drop 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		animation-delay: calc(0.25s + var(--d));
	}
	.note {
		transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
	}
	@media (hover: hover) {
		.note:hover {
			transform: translateY(-2px);
		}
	}
	.moving {
		position: relative;
		z-index: 1;
		box-shadow: 0 0 0 1.5px var(--color-primary);
	}
	/* Before the board is seen (JS only), the card waits in Planned's empty slot. */
	.window:global([data-pending]) .moving {
		transform: translateX(calc(-100% - 12px));
	}
	.window:global([data-inview]) .moving {
		animation: glide 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.9s backwards;
	}
	.window:global([data-inview]) .slot {
		animation: fade 0.4s ease-out 1.8s both;
	}
	@keyframes glide {
		0% {
			transform: translateX(calc(-100% - 12px));
			box-shadow: 0 0 0 1.5px var(--color-primary);
		}
		25% {
			transform: translateX(calc(-100% - 12px)) translateY(-6px) rotate(-2deg);
			box-shadow:
				0 16px 32px -12px rgb(0 0 0 / 0.35),
				0 0 0 1.5px var(--color-primary);
		}
		75% {
			transform: translateY(-6px) rotate(-1deg);
			box-shadow:
				0 16px 32px -12px rgb(0 0 0 / 0.35),
				0 0 0 1.5px var(--color-primary);
		}
		100% {
			transform: none;
			box-shadow: 0 0 0 1.5px var(--color-primary);
		}
	}
	@keyframes settle {
		from {
			opacity: 0;
			transform: translateY(24px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes fade {
		to {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.note,
		.window:global([data-inview]),
		.window:global([data-inview]) .note:not(.moving),
		.window:global([data-inview]) .moving,
		.window:global([data-inview]) .slot {
			animation: none;
			transition: none;
		}
		.window:global([data-inview]) .slot {
			opacity: 0;
		}
	}
</style>
