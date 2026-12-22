<script lang="ts">
	import type { Snippet } from 'svelte';
	import { stageColor } from '#lib/stage-colors.ts';
	import type { Stage } from '#lib/stages.ts';

	let {
		message,
		hint,
		stage = 'idea',
		children
	}: { message: string; hint?: string; stage?: Stage; children?: Snippet } = $props();
</script>

<div class="rise mx-auto mt-10 flex max-w-sm flex-col items-center gap-1 text-center">
	<span
		class="float mb-3 grid size-14 place-items-center rounded-full"
		style:background-color="color-mix(in oklab, {stageColor[stage]} 14%, transparent)"
		style:color={stageColor[stage]}
		aria-hidden="true"
	>
		<svg
			viewBox="0 0 24 24"
			class="size-6"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="M9 18h6M10 21h4" />
			<path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
		</svg>
	</span>
	<p class="text-secondary">{message}</p>
	{#if hint}<p class="text-secondary text-sm">{hint}</p>{/if}
	{@render children?.()}
</div>
