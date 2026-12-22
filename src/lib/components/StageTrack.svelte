<script lang="ts">
	import { STAGES, type Stage } from '#lib/stages.ts';
	import { stageColor } from '#lib/stage-colors.ts';

	// StackNote's signature mark: six segments, filled up to the idea's stage.
	// `animate` fills them in one by one (the app); the landing page runs its own motion.
	let {
		stage,
		size = 'sm',
		animate = false
	}: { stage: Stage; size?: 'sm' | 'lg'; animate?: boolean } = $props();

	const reached = $derived(STAGES.indexOf(stage));
</script>

<span class="flex {size === 'lg' ? 'gap-1' : 'gap-0.5'}" aria-hidden="true">
	{#each STAGES as s, i (s)}
		<i
			class="flex-1 rounded-full {size === 'lg' ? 'h-2' : 'h-1'} {animate ? 'seg' : ''}"
			style:--s={i}
			style:background={i <= reached
				? stageColor[s]
				: 'color-mix(in oklab, currentColor 12%, transparent)'}
		></i>
	{/each}
</span>
