<script lang="ts">
	import StageTrack from './StageTrack.svelte';

	// lucide paths, drawn at 18px with a 1.5 stroke
	const items = [
		{
			title: 'Six clear stages',
			text: 'Idea, Exploring, Planned, Building, Shipped, Parked.',
			icon: 'M3 3h5v18H3zM10 3h4v12h-4zM16 3h5v8h-5z'
		},
		{
			title: 'Park, don’t delete',
			text: 'Not the right time? Set it aside and bring it back when it is.',
			icon: 'M3 4h18v4H3zM5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4'
		},
		{
			title: 'Private by design',
			text: 'Your notes are visible only to you, behind a verified sign-in.',
			icon: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4'
		},
		{
			title: 'Light and dark',
			text: 'Follows your device, day or night, or pick one yourself.',
			icon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z'
		}
	];
</script>

<section class="mx-auto max-w-[1120px] px-6 pb-24 sm:pb-32">
	<h2 class="max-w-[18ch] text-[clamp(32px,4.4vw,48px)] leading-[1.1] font-medium tracking-[-0.02em]">
		Built around how ideas actually grow
	</h2>
	<p class="text-secondary mt-4 max-w-[36rem] text-lg leading-[1.5]">
		Capture in seconds, sort at your own pace, and always know what comes next.
	</p>

	<div
		class="border-base-content/10 mt-12 grid items-center gap-8 border-t pt-12 md:grid-cols-2 md:gap-16"
	>
		<div>
			<h3 class="text-2xl font-medium">Capture fast</h3>
			<p class="text-secondary mt-3 max-w-[28rem] leading-[1.5]">
				Type a thought, press enter, move on. You can add detail later, when the idea has earned it.
			</p>
		</div>
		<div class="bg-base-100 border-base-content/10 rounded-2xl border p-4" aria-hidden="true">
			<div class="card-note bg-base-200 border-base-content/10 flex h-12 items-center gap-3 rounded-full border pr-1.5 pl-4 text-[15px]">
				<span class="text-secondary">Weekend bread journal</span>
				<span class="bg-base-content/60 -ml-2 h-5 w-px"></span>
				<b class="bg-primary text-primary-content ml-auto rounded-full px-4 py-2 text-sm font-medium"
					>Add</b
				>
			</div>
			<div class="card-note bg-base-200 border-base-content/8 mt-3 rounded-xl border p-3">
				<p class="text-sm font-medium">Seed swap for the neighbourhood</p>
				<p class="text-secondary mt-1 text-xs">Added just now</p>
				<div class="mt-3 max-w-40"><StageTrack stage="idea" /></div>
			</div>
		</div>
	</div>

	<ul class="mt-16 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
		{#each items as item (item.title)}
			<li class="border-base-content/10 border-t pt-6">
				<svg
					class="text-secondary size-[18px]"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"><path d={item.icon} /></svg
				>
				<h3 class="mt-4 text-base font-medium">{item.title}</h3>
				<p class="text-secondary mt-2 text-[15px] leading-[1.5]">{item.text}</p>
				{#if item.title === 'Six clear stages'}
					<div class="mt-4"><StageTrack stage="shipped" size="lg" /></div>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	:global([data-theme='notes-dark']) .card-note {
		background: var(--color-base-300);
	}
	@media (prefers-color-scheme: dark) {
		:global(html:not([data-theme])) .card-note {
			background: var(--color-base-300);
		}
	}
</style>
