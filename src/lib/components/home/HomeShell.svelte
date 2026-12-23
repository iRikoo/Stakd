<script lang="ts">
	import type { Snippet } from 'svelte';
	import HomeNav from './HomeNav.svelte';
	import SiteFooter from './SiteFooter.svelte';

	// `back` swaps the brand in the nav for a back link, for pages reached from somewhere else.
	let { children, back = false }: { children: Snippet; back?: boolean } = $props();
</script>

<div
	class="bg-base-100 text-base-content min-h-screen overflow-x-clip text-[1.0625rem] leading-[1.47]"
>
	<HomeNav {back} />
	<main id="top">
		{@render children()}
	</main>
	<SiteFooter />
</div>
