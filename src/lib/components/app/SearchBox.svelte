<script lang="ts">
	import { page } from '$app/state';

	let { q, hidden: hiddenIn = {} }: { q: string; hidden?: Record<string, string> } = $props();

	// `q` is the search box's own field, so a `q` entry in `hidden` is ignored.
	const hidden = $derived(Object.fromEntries(Object.entries(hiddenIn).filter(([k]) => k !== 'q')));

	// The current path with `q` removed and the hidden entries kept.
	const clearHref = $derived.by(() => {
		const params = new URLSearchParams();
		for (const [k, v] of Object.entries(hidden)) params.set(k, v);
		const qs = params.toString();
		return page.url.pathname + (qs ? '?' + qs : '');
	});
</script>

<form
	method="GET"
	class="flex w-full items-center gap-3 sm:w-auto"
	data-sveltekit-keepfocus
	data-sveltekit-noscroll
>
	{#each Object.entries(hidden) as [name, value] (name)}
		<input type="hidden" {name} {value} />
	{/each}
	<div class="relative w-full sm:w-[260px]">
		<svg
			viewBox="0 0 24 24"
			class="text-secondary pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<circle cx="11" cy="11" r="7" />
			<path d="m20 20-3.5-3.5" />
		</svg>
		<input
			class="bg-base-200 focus-visible:ring-primary/50 w-full rounded-full py-2 pr-4 pl-10 text-sm transition-colors outline-none hover:bg-base-300/60 focus-visible:ring-2"
			type="search"
			name="q"
			value={q}
			placeholder="Search ideas…"
			aria-label="Search ideas"
		/>
	</div>
	{#if q}
		<a
			class="text-secondary hover:text-base-content text-sm whitespace-nowrap underline transition-colors"
			href={clearHref}>Clear</a
		>
	{/if}
</form>
