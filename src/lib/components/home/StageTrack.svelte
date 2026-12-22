<script lang="ts">
	import { stages, type Stage } from './sample-ideas';
	import { stageColor } from '#lib/stage-colors.ts';

	// The signature detail: six segments, filled up to the idea's stage.
	let { stage, size = 'sm' }: { stage: Stage; size?: 'sm' | 'lg' } = $props();

	const reached = $derived(stages.findIndex((s) => s.id === stage));
</script>

<span class="flex {size === 'lg' ? 'gap-1' : 'gap-0.5'}" aria-hidden="true">
	{#each stages as s, i (s.id)}
		<i
			class="flex-1 rounded-full {size === 'lg' ? 'h-2' : 'h-1'}"
			style:background={i <= reached
				? stageColor[s.id]
				: 'color-mix(in oklab, currentColor 12%, transparent)'}
		></i>
	{/each}
</span>
