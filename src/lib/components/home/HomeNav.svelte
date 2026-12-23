<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import BackLink from '#lib/components/BackLink.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';

	let { back = false }: { back?: boolean } = $props();

	// Arrived from another page of the site: Back returns there (the landing page or the app).
	// Opened directly, it goes to the landing page.
	let cameFromSite = $state(false);
	afterNavigate(({ from }) => (cameFromSite = !!from));

	function goBack(e: MouseEvent) {
		if (!cameFromSite) return;
		e.preventDefault();
		history.back();
	}
</script>

<header class="bg-base-100/80 sticky top-0 z-40 text-sm backdrop-blur-xl backdrop-saturate-150">
	<nav aria-label="Primary" class="flex h-14 items-center justify-between px-5">
		{#if back}
			<BackLink href="/" label="Back" onclick={goBack} />
		{:else}
			<a class="rounded-lg text-base font-semibold" href="/"><Logo /></a>
		{/if}
		<div class="flex items-center gap-3">
			<ThemeToggle stored={page.data.theme ?? null} />
			{#if page.data.user}
				<a class="text-secondary hover:text-base-content rounded-lg transition-colors" href="/app">
					Open app
				</a>
			{:else}
				<a
					class="text-secondary hover:text-base-content rounded-lg transition-colors"
					href="/login"
				>
					Sign in
				</a>
				<a class="btn btn-primary btn-sm px-3.5 font-medium" href="/signup">Sign up</a>
			{/if}
		</div>
	</nav>
</header>
