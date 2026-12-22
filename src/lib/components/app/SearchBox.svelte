<script lang="ts">
	import { tick } from 'svelte';
	import { page } from '$app/state';
	import { navSearch } from '#lib/nav-search.ts';

	// `open` only matters below `lg`, where the box is a row that the header icon expands.
	let { open = false }: { open?: boolean } = $props();

	let input: HTMLInputElement | undefined = $state();

	const ctx = $derived(navSearch(page.url, page.route.id));
	const here = $derived(ctx.here);
	const q = $derived(ctx.q);
	const hidden = $derived(ctx.hidden);
	const clearHref = $derived.by(() => {
		const qs = new URLSearchParams(hidden).toString();
		return page.url.pathname + (qs ? '?' + qs : '');
	});

	$effect(() => {
		if (open) tick().then(() => input?.focus());
	});
</script>

<form
	id="nav-search"
	method="GET"
	action={here ? undefined : '/app/list'}
	role="search"
	class="order-last w-full items-center lg:order-none lg:flex lg:w-[220px] {open
		? 'flex'
		: 'hidden target:flex'}"
	data-sveltekit-keepfocus
	data-sveltekit-noscroll
>
	{#each hidden as [name, value] (name)}
		<input type="hidden" {name} {value} />
	{/each}
	<div class="relative w-full">
		<svg
			viewBox="0 0 24 24"
			class="text-secondary pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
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
			bind:this={input}
			class="bg-base-200 focus-visible:ring-primary hover:bg-base-300/60 h-8 w-full rounded-full pr-8 pl-9 text-sm transition-colors outline-none focus-visible:ring-2 [&::-webkit-search-cancel-button]:appearance-none"
			type="search"
			name="q"
			value={q}
			placeholder="Search ideas…"
			aria-label="Search ideas"
		/>
		{#if q}
			<a
				class="pop text-secondary hover:text-base-content absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded-full transition-colors"
				href={clearHref}
				aria-label="Clear"
			>
				<svg
					viewBox="0 0 24 24"
					class="size-3.5"
					fill="none"
					stroke="currentColor"
					stroke-width="2.5"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d="M6 6l12 12M18 6 6 18" />
				</svg>
			</a>
		{/if}
	</div>
</form>
