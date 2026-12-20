<script lang="ts">
	import { stages } from './sample-ideas';
	import { stageColor } from '#lib/stage-colors.ts';
</script>

<section class="mx-auto max-w-270 px-5.5 pb-18 sm:pb-24">
	<div class="mb-12">
		<h2 class="max-w-[16ch] text-[clamp(32px,5.4vw,56px)] leading-[1.07] font-bold tracking-[-0.03em]">
			Built around how ideas actually grow.
		</h2>
		<p class="text-secondary mt-4 max-w-[28em] text-[clamp(19px,2.2vw,24px)] leading-[1.3] tracking-tight">
			Capture in seconds, sort at your own pace, and always know what comes next.
		</p>
	</div>
	<div class="grid grid-cols-1 gap-4 min-[901px]:grid-cols-6">
		<article class="tile min-[901px]:col-span-4">
			<div>
				<h3>Capture fast</h3>
				<p>Type a thought, press enter, move on. You can add detail later, when the idea has earned it.</p>
			</div>
			<div class="bg-base-300 text-secondary mt-7 flex items-center gap-3 rounded-full py-2 pr-2 pl-5 text-[15px]" aria-hidden="true">
				New idea…
				<b class="bg-primary text-primary-content ml-auto rounded-full px-4.5 py-2 text-sm font-medium">Add</b>
			</div>
		</article>
		<article class="tile min-[901px]:col-span-2">
			<div>
				<h3>Six clear stages</h3>
				<p>Idea, Exploring, Planned, Building, Shipped, Parked.</p>
			</div>
			<div class="mt-7 flex gap-1.5" aria-hidden="true">
				{#each stages as stage, i (stage.id)}
					<i class="h-2 flex-1 rounded-full" style:background={stageColor[stage.id]} style:opacity={i > 4 ? 0.5 : 1}></i>
				{/each}
			</div>
		</article>
		<article class="tile min-[901px]:col-span-2">
			<div>
				<h3>Park, don’t delete</h3>
				<p>Not the right time? Set it aside and bring it back when it is.</p>
			</div>
			<div class="bg-base-300 mt-7 flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-medium" aria-hidden="true">
				<i class="size-2 rounded-full" style:background={stageColor.parked}></i>Sticker subscription
				<small class="text-secondary ml-auto font-normal">Parked</small>
			</div>
		</article>
		<article class="tile min-[901px]:col-span-2">
			<div>
				<h3>Private by design</h3>
				<p>Your notes are visible only to you, behind a verified sign-in.</p>
			</div>
			<div class="mt-5 flex items-center gap-2.5" aria-hidden="true">
				<span class="text-[44px] leading-none">🔒</span>
				<span class="bg-base-300 text-secondary rounded-full px-3.5 py-1.5 text-[13px] font-medium">Only you</span>
			</div>
		</article>
		<article class="tile min-[901px]:col-span-2">
			<div>
				<h3>Light &amp; dark</h3>
				<p>Follows your device, day or night.</p>
			</div>
			<div class="border-base-content/10 mt-7 flex h-16 overflow-hidden rounded-2xl border" aria-hidden="true">
				<div class="flex-1 bg-[#ffffff]"></div>
				<div class="flex-1 bg-[#f5f5f7]"></div>
				<div class="flex-1 bg-[#e8e8ed]"></div>
				<div class="flex-1 bg-[#2c2c2e]"></div>
				<div class="flex-1 bg-[#1d1d1f]"></div>
				<div class="flex-1 bg-[#000000]"></div>
			</div>
		</article>
	</div>
</section>

<style>
	.tile {
		background: var(--color-base-200);
		border-radius: 24px;
		padding: 26px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
		overflow: hidden;
	}
	@media (min-width: 601px) {
		.tile {
			border-radius: 28px;
			padding: 32px;
		}
	}
	@media (min-width: 901px) {
		.tile {
			min-height: 280px;
			gap: 0;
		}
	}
	.tile h3 {
		font-size: clamp(24px, 2.8vw, 32px);
		line-height: 1.1;
		letter-spacing: -0.025em;
		font-weight: 700;
	}
	.tile p {
		color: var(--color-secondary);
		margin-top: 10px;
		max-width: 24em;
		font-size: 17px;
		line-height: 1.35;
	}
</style>
