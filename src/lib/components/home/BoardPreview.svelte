<script lang="ts">
	import { type Stage, sampleIdeas, stages } from './sample-ideas';
	import { stageColor } from '#lib/stage-colors.ts';
	import StageTrack from './StageTrack.svelte';

	// The one card shown mid-move, lifted out of Planned on its way into Building.
	const MOVING = 'Budget planner for trips';

	const ideasFor = (id: Stage) => sampleIdeas.filter((i) => i.stage === id);
</script>

<!-- Decorative preview: exposed as a single labelled image, inner content hidden. -->
<section id="how-it-works" class="mx-auto max-w-[1120px] scroll-mt-8 px-6 pb-24 sm:pb-32">
	<div
		class="window bg-base-100 border-base-content/10 overflow-hidden rounded-[20px] border"
		role="img"
		aria-label="Preview of the idea board, with one idea moving from Planned to Building"
	>
		<div
			aria-hidden="true"
			class="border-base-content/10 flex h-12 items-center gap-2 border-b px-4"
		>
			<span class="bg-base-content/15 size-3 rounded-full"></span>
			<span class="bg-base-content/15 size-3 rounded-full"></span>
			<span class="bg-base-content/15 size-3 rounded-full"></span>
			<span class="ml-3 text-sm font-medium">Board</span>
			<span class="text-secondary ml-2 hidden text-xs tabular-nums sm:inline">12 ideas · 1 building · 2 shipped</span>
		</div>
		<div
			aria-hidden="true"
			class="grid grid-cols-2 items-start gap-3 p-4 sm:grid-cols-3 md:grid-cols-6"
		>
			{#each stages as stage, n (stage.id)}
				<div class={n > 2 ? 'hidden md:block' : n === 2 ? 'hidden sm:block' : ''}>
					<div class="mb-3 flex items-center gap-2 px-1 text-[13px] font-medium">
						<i class="size-2 rounded-full" style:background={stageColor[stage.id]}></i>
						{stage.label}
						<span class="text-secondary ml-auto font-normal tabular-nums"
							>{ideasFor(stage.id).length}</span
						>
					</div>
					<div class="flex flex-col gap-2 {stage.id === 'parked' ? 'opacity-60' : ''}">
						{#if stage.id === 'planned'}
							<div class="border-base-content/15 h-[76px] rounded-xl border border-dashed"></div>
						{/if}
						{#each ideasFor(stage.id) as idea (idea.title)}
							<div
								class={[
									'card-note bg-base-200 border-base-content/8 rounded-xl border p-3',
									idea.title === MOVING && 'moving'
								]}
							>
								<p class="text-[13px] leading-[1.35] font-medium">{idea.title}</p>
								<p class="text-secondary mt-1 text-xs">{idea.meta}</p>
								<div class="text-base-content mt-3"><StageTrack stage={idea.stage} /></div>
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
		box-shadow: 0 24px 48px -24px rgb(0 0 0 / 0.18);
	}
	:global([data-theme='notes-dark']) .window {
		box-shadow: none;
	}
	:global([data-theme='notes-dark']) .card-note {
		background: var(--color-base-300);
	}
	@media (prefers-color-scheme: dark) {
		:global(html:not([data-theme])) .window {
			box-shadow: none;
		}
		:global(html:not([data-theme])) .card-note {
			background: var(--color-base-300);
		}
	}
	.moving {
		transform: translate(-28px, -6px) rotate(-2deg);
		box-shadow:
			0 12px 28px -8px rgb(0 0 0 / 0.28),
			0 0 0 1.5px var(--color-primary);
		position: relative;
		z-index: 1;
	}
	@media (max-width: 767px) {
		.moving {
			transform: none;
			box-shadow: 0 0 0 1.5px var(--color-primary);
		}
	}
</style>
