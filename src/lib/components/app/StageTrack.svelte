<script lang="ts">
	import { STAGES, type Stage } from '#lib/stages.ts';
	import { stageColor } from '#lib/stage-colors.ts';

	// The same mark as the landing page: six segments, filled up to the idea's stage.
	let { stage }: { stage: Stage } = $props();

	const reached = $derived(STAGES.indexOf(stage));
</script>

<span class="flex gap-0.5" aria-hidden="true">
	{#each STAGES as s, i (s)}
		<i
			class="seg h-1 flex-1 rounded-full"
			style:--s={i}
			style:background={i <= reached
				? stageColor[s]
				: 'color-mix(in oklab, currentColor 12%, transparent)'}
		></i>
	{/each}
</span>
