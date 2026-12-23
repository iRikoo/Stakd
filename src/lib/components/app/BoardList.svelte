<script lang="ts">
	import type { Snippet } from 'svelte';

	// The shared shape of the lists under the board: a heading, a line about it and one panel of
	// rows. Side by side, both panels start and end at the same height.
	let {
		id,
		title,
		subtitle,
		hint,
		note,
		children
	}: {
		id: string;
		title: string;
		/** Short enough for one line on a small laptop, so the panels line up. */
		subtitle: string;
		/** Shown instead of the rows while there are none. */
		hint?: string;
		/** A last line under the rows. */
		note?: string;
		/** The rows, each an `li`. */
		children: Snippet;
	} = $props();
</script>

<section aria-labelledby={id} class="flex min-w-0 flex-col">
	<h2 {id} class="scroll-mt-28 text-xl tracking-tight">{title}</h2>
	<p class="text-secondary mt-1 mb-4 text-sm">{subtitle}</p>
	{#if hint}
		<div
			class="border-base-content/15 grid min-h-20 flex-1 place-items-center rounded-2xl border border-dashed px-5 py-4"
		>
			<p class="text-secondary max-w-sm text-center text-sm text-balance">{hint}</p>
		</div>
	{:else}
		<div class="rise bg-base-200 flex-1 rounded-2xl px-5 py-1">
			<ul class="divide-base-content/8 divide-y">
				{@render children()}
			</ul>
			{#if note}
				<p class="text-secondary border-base-content/8 border-t py-3.5 pl-[1.875rem] text-sm">
					{note}
				</p>
			{/if}
		</div>
	{/if}
</section>
