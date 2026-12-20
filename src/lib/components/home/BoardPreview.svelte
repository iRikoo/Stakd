<script lang="ts">
	import { type Stage, sampleIdeas, stages } from './sample-ideas';
	import { stageColor } from '#lib/stage-colors.ts';
	const ideasFor = (id: Stage) => sampleIdeas.filter((i) => i.stage === id);
	const countFor = (id: Stage) => ideasFor(id).length;
</script>

<!-- Decorative preview: exposed as a single labelled image, inner content hidden. -->
<section id="how-it-works" class="stage mx-auto max-w-270 scroll-mt-6 px-5.5 pt-6 pb-18 sm:pb-24">
	<div
		class="window bg-base-200 border-base-content/10 overflow-hidden rounded-[18px] border"
		role="img"
		aria-label="Preview of the idea board with six stage columns"
	>
		<div aria-hidden="true" class="border-base-content/10 flex items-center gap-2 border-b px-4.5 py-3.5">
			<span class="bg-base-300 size-3 rounded-full"></span>
			<span class="bg-base-300 size-3 rounded-full"></span>
			<span class="bg-base-300 size-3 rounded-full"></span>
			<span class="ml-3 text-[13px] font-semibold">All ideas</span>
			<span class="bg-base-300 text-secondary ml-auto hidden rounded-full px-3.5 py-1 text-xs sm:block"
				>Search ideas</span
			>
		</div>
		<div aria-hidden="true" class="board grid grid-cols-[repeat(6,168px)] gap-3 overflow-x-auto p-4 md:grid-cols-[repeat(6,minmax(150px,1fr))]">
			{#each stages as stage (stage.id)}
				<div class={stage.id === 'parked' ? 'opacity-60' : ''}>
					<h3 class="text-secondary flex justify-between px-1 pb-2.5 text-xs font-semibold tracking-normal">
						<span
							><i
								class="mr-1.5 inline-block size-2 rounded-full"
								style:background={stageColor[stage.id]}
							></i>{stage.label}</span
						>
						<span class="font-medium">{countFor(stage.id)}</span>
					</h3>
					{#each ideasFor(stage.id) as idea, n (idea.title)}
						<div
							class={[
								'bg-base-300 mb-2.5 rounded-xl p-3 text-[13px] leading-[1.35] font-medium',
								stage.id === 'idea' && n === 0 && 'new'
							]}
						>
							{idea.title}
							<small class="text-secondary mt-1.5 block text-[11px] font-normal">{idea.meta}</small>
						</div>
					{/each}
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.stage {
		perspective: 1600px;
	}
	.window {
		box-shadow:
			0 60px 120px -30px color-mix(in oklab, var(--color-primary) 25%, transparent),
			0 30px 60px -20px rgb(0 0 0 / 0.25);
		transform: rotateX(4deg);
		transform-origin: 50% 0;
		animation: float 7s ease-in-out infinite;
	}
	.board {
		scrollbar-width: none;
	}
	.board::-webkit-scrollbar {
		display: none;
	}
	.new {
		outline: 1.5px solid var(--color-primary);
		outline-offset: -1.5px;
	}
	@keyframes float {
		0%,
		100% {
			transform: rotateX(4deg) translateY(0);
		}
		50% {
			transform: rotateX(4deg) translateY(-8px);
		}
	}
	@media (prefers-color-scheme: dark) {
		.window {
			box-shadow:
				0 60px 120px -30px color-mix(in oklab, var(--color-primary) 28%, transparent),
				0 30px 60px -20px rgb(0 0 0 / 0.9);
		}
	}
	@media (max-width: 600px), (prefers-reduced-motion: reduce) {
		.window {
			transform: none;
			animation: none;
		}
	}
</style>
