<script lang="ts">
	import { inview } from '#lib/inview.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import StageTrack from '#lib/components/StageTrack.svelte';
</script>

<section class="mx-auto max-w-[70rem] px-6 pb-24 sm:pb-32">
	<div class="intro mb-12" {@attach inview}>
		<h2
			class="max-w-[16ch] text-[clamp(2rem,5vw,3.5rem)] leading-[1.07] font-semibold tracking-[-0.03em]"
		>
			Quick to add, easy to come back to
		</h2>
		<p
			class="text-secondary mt-4 max-w-[28em] text-[clamp(1.1875rem,2.2vw,1.5rem)] leading-[1.3] tracking-[-0.01em]"
		>
			Write it down now. Sort it out when you have the time.
		</p>
	</div>

	<div class="tiles grid grid-cols-1 gap-4 lg:grid-cols-6" {@attach inview}>
		<article class="tile lg:col-span-4" style="--i:0">
			<div>
				<h3>Capture fast</h3>
				<p>
					Type a thought, press enter, move on. You can add detail later, when the idea has earned
					it.
				</p>
			</div>
			<div aria-hidden="true">
				<div class="panel flex h-12 items-center gap-3 rounded-full pr-1.5 pl-5 text-[0.9375rem]">
					<span class="typed">Weekend bread journal</span>
					<b
						class="bg-primary text-primary-content ml-auto rounded-full px-4 py-2 text-sm font-medium"
					>
						Add
					</b>
				</div>
				<ul class="divide-base-content/10 mt-4 divide-y px-5 text-[0.9375rem]">
					{#each ['Shared packing lists', 'Library of local trail maps'] as title (title)}
						<li class="flex items-center gap-3 py-3">
							<i class="size-2 rounded-full" style:background={stageColor.idea}></i>{title}
							<small class="text-secondary ml-auto text-[0.8125rem]">Inbox</small>
						</li>
					{/each}
				</ul>
			</div>
		</article>
		<article class="tile lg:col-span-2" style="--i:1">
			<div>
				<h3>Park, don’t delete</h3>
				<p>Not the right time? Set it aside and bring it back when it is.</p>
			</div>
			<div
				class="park panel flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium"
				aria-hidden="true"
			>
				<i class="size-2 rounded-full" style:background={stageColor.parked}></i>Sticker subscription
				<small class="text-secondary ml-auto font-normal">Parked</small>
			</div>
		</article>
		<article class="tile lg:col-span-2" style="--i:2">
			<div>
				<h3>Private by design</h3>
				<p>Your notes are encrypted and kept behind your own sign-in.</p>
			</div>
			<div class="panel flex size-14 items-center justify-center rounded-full" aria-hidden="true">
				<svg
					class="size-6"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<rect x="5" y="11" width="14" height="10" rx="2" /><path
						class="shackle"
						d="M8 11V7a4 4 0 0 1 8 0v4"
					/>
				</svg>
			</div>
		</article>
		<article class="tile lg:col-span-4" style="--i:3">
			<div>
				<h3>Light and dark</h3>
				<p>Follows your device, day or night, or pick one yourself.</p>
			</div>
			<div class="modes grid grid-cols-2 gap-3 sm:gap-4" aria-hidden="true">
				{#each ['light', 'dark'] as mode (mode)}
					<div class="mode {mode} rounded-2xl p-4 sm:p-5">
						<div class="flex items-center gap-2 text-[0.8125rem] font-semibold">
							<i class="size-2 rounded-full" style:background={stageColor.shipped}></i>Shipped
						</div>
						<div class="mini mt-3 rounded-xl p-3">
							<p class="text-[0.8125rem] font-medium">Reading log</p>
							<div class="mt-3"><StageTrack stage="shipped" /></div>
						</div>
					</div>
				{/each}
			</div>
		</article>
	</div>
</section>

<style>
	.tile {
		background: var(--color-base-200);
		border-radius: 1.75rem;
		padding: 2rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 1.5rem;
		overflow: hidden;
		transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
	}
	@media (min-width: 1024px) {
		.tile {
			min-height: 17.5rem;
		}
	}
	.tile h3 {
		font-size: clamp(1.5rem, 2.8vw, 2rem);
		line-height: 1.1;
		letter-spacing: -0.02em;
		font-weight: 600;
	}
	.tile > :first-child p {
		color: var(--color-secondary);
		margin-top: 0.5rem;
		max-width: 24em;
		font-size: 1.0625rem;
		line-height: 1.4;
	}
	.panel {
		background: light-dark(#fff, var(--color-base-300));
	}
	/* These two never follow the page theme: each one shows its own. */
	.light {
		background: #fff;
		color: #1d1d1f;
	}
	.light .mini {
		background: #f5f5f7;
	}
	.dark {
		background: #0e0e11;
		color: #f5f5f7;
	}
	.dark .mini {
		background: #27272e;
	}
	@media (hover: hover) {
		.tile:hover {
			transform: translateY(-4px);
		}
	}
	/* Tiles rise in one after another when the grid scrolls into view. */
	.tiles:global([data-pending]) .tile {
		opacity: 0;
		transform: translateY(16px);
	}
	.tiles:global([data-inview]) .tile {
		animation: rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		animation-delay: calc(var(--i) * 60ms);
	}
	/* The quick-add text types itself in. */
	.typed {
		display: inline-block;
		white-space: nowrap;
		border-right: 1.5px solid var(--color-primary);
		padding-right: 2px;
	}
	.tiles:global([data-inview]) .typed {
		animation: type 1.1s steps(21, end) 0.4s both;
	}
	/* The section heading rises in on scroll. */
	.intro:global([data-pending]) {
		opacity: 0;
		transform: translateY(16px);
	}
	.intro:global([data-inview]) {
		animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards;
	}
	/* Park: the idea slides into its parked spot and dims. */
	.tiles:global([data-inview]) .park {
		animation: park 1s cubic-bezier(0.22, 1, 0.36, 1) 0.5s both;
	}
	/* Private: the lock closes. */
	.shackle {
		transform-box: fill-box;
	}
	.tiles:global([data-inview]) .shackle {
		animation: lock 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.8s both;
	}
	/* Light and dark: the two cards meet from either side. */
	.tiles:global([data-inview]) .modes > :first-child {
		animation: from-left 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.6s both;
	}
	.tiles:global([data-inview]) .modes > :last-child {
		animation: from-right 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.6s both;
	}
	@keyframes park {
		from {
			opacity: 1;
			transform: translateX(32px);
		}
		60% {
			opacity: 1;
			transform: none;
		}
		to {
			opacity: 0.6;
			transform: none;
		}
	}
	@keyframes lock {
		from {
			transform: translateY(-3px);
		}
		to {
			transform: none;
		}
	}
	@keyframes from-left {
		from {
			opacity: 0;
			transform: translateX(-16px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes from-right {
		from {
			opacity: 0;
			transform: translateX(16px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes type {
		from {
			clip-path: inset(0 100% 0 0);
		}
		to {
			clip-path: inset(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tile,
		.tiles:global([data-inview]) .tile,
		.tiles:global([data-inview]) .typed,
		.intro:global([data-inview]),
		.tiles:global([data-inview]) .park,
		.tiles:global([data-inview]) .shackle,
		.tiles:global([data-inview]) .modes > * {
			animation: none;
			transition: none;
			opacity: 1;
		}
		.tiles:global([data-inview]) .park {
			opacity: 0.6;
		}
	}
</style>
