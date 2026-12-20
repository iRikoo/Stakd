<script lang="ts">
	import SearchBox from './SearchBox.svelte';

	let {
		title,
		subtitle,
		q,
		testId
	}: { title: string; subtitle?: string; q: string; testId?: string } = $props();
</script>

<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
	<div class="min-w-0">
		<h1 class="text-[32px] leading-[1.1] font-bold tracking-[-0.03em] wrap-anywhere">{title}</h1>
		{#if subtitle}
			<p class="text-secondary mt-1" data-testid={testId}>{subtitle}</p>
		{/if}
	</div>
	<SearchBox {q} />
</div>
