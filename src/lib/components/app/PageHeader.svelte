<script lang="ts">
	let {
		title,
		subtitle,
		testId,
		inline = false
	}: { title: string; subtitle?: string; testId?: string; inline?: boolean } = $props();
</script>

<div class="mb-6 min-w-0 {inline ? 'flex flex-wrap items-baseline gap-x-4 gap-y-1' : ''}">
	<h1 class="text-[32px] leading-[1.1] font-semibold tracking-[-0.03em] wrap-anywhere">{title}</h1>
	{#if subtitle}
		<p
			class="fade-in text-secondary {inline ? 'text-sm tabular-nums' : 'mt-1'}"
			data-testid={testId}
		>
			{subtitle}
		</p>
	{/if}
</div>
