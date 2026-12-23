<script lang="ts">
	let {
		title,
		subtitle,
		testId,
		inline = false,
		class: className = 'mb-6'
	}: {
		title: string;
		subtitle?: string;
		testId?: string;
		inline?: boolean;
		class?: string;
	} = $props();
</script>

<div class="min-w-0 {className} {inline ? 'flex flex-wrap items-baseline gap-x-4 gap-y-1' : ''}">
	<h1 class="text-[2rem] leading-[1.1] font-semibold tracking-[-0.03em] wrap-anywhere">{title}</h1>
	{#if subtitle}
		<p
			class="fade-in text-secondary {inline ? 'text-sm tabular-nums' : 'mt-1'}"
			data-testid={testId}
		>
			{subtitle}
		</p>
	{/if}
</div>
