<script lang="ts">
	import type { Snippet } from 'svelte';
	import HomeNav from './HomeNav.svelte';
	import SiteFooter from './SiteFooter.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="bg-base-100 text-base-content min-h-screen overflow-x-clip text-[17px] leading-[1.47]">
	<HomeNav />
	<main id="top">
		{@render children()}
	</main>
	<SiteFooter />
</div>
