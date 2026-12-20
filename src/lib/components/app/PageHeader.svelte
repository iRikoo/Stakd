<script lang="ts">
	let {
		title,
		subtitle,
		testId
	}: { title: string; subtitle?: string; testId?: string } = $props();
</script>

<div class="mb-6 min-w-0">
	<h1 class="text-[32px] leading-[1.1] font-bold tracking-[-0.03em] wrap-anywhere">{title}</h1>
	{#if subtitle}
		<p class="text-secondary mt-1" data-testid={testId}>{subtitle}</p>
	{/if}
</div>
