<script lang="ts">
	import type { Snippet } from 'svelte';
	import HomeNav from './HomeNav.svelte';
	import SiteFooter from './SiteFooter.svelte';

	let { children }: { children: Snippet } = $props();
</script>

<!-- Public pages get a warm ink tint (a maker's desk); the app keeps its neutral greys. -->
<div class="home bg-base-100 text-base-content min-h-screen overflow-x-clip text-[17px] leading-[1.47]">
	<HomeNav />
	<main id="top">
		{@render children()}
	</main>
	<SiteFooter />
</div>

<style>
	.home {
		--color-base-100: #f7f4ee;
		--color-base-200: #fdfbf7;
		--color-base-300: #efe9df;
		--color-base-content: #1f1b16;
		--color-secondary: #5e554a;
	}
	:global([data-theme='notes-dark']) .home {
		--color-base-100: #161513;
		--color-base-200: #1c1a18;
		--color-base-300: #262421;
		--color-base-content: #efe9de;
		--color-secondary: #aaa398;
	}
	@media (prefers-color-scheme: dark) {
		:global(html:not([data-theme])) .home {
			--color-base-100: #161513;
			--color-base-200: #1c1a18;
			--color-base-300: #262421;
			--color-base-content: #efe9de;
			--color-secondary: #aaa398;
		}
	}
</style>
