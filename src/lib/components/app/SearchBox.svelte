<script lang="ts">
	import { page } from '$app/state';

	let { q, hidden = {} }: { q: string; hidden?: Record<string, string> } = $props();

	// The current path with `q` removed and the hidden entries kept.
	const clearHref = $derived.by(() => {
		const params = new URLSearchParams();
		for (const [k, v] of Object.entries(hidden)) params.set(k, v);
		const qs = params.toString();
		return page.url.pathname + (qs ? '?' + qs : '');
	});
</script>

<form method="GET" class="flex items-center gap-3" data-sveltekit-keepfocus data-sveltekit-noscroll>
	{#each Object.entries(hidden) as [name, value] (name)}
		<input type="hidden" {name} {value} />
	{/each}
	<input
		class="bg-base-200 w-full rounded-full px-4 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-current"
		type="search"
		name="q"
		value={q}
		placeholder="Search ideas…"
		aria-label="Search ideas"
	/>
	{#if q}
		<a class="text-secondary text-sm whitespace-nowrap underline" href={clearHref}>Clear</a>
	{/if}
</form>
