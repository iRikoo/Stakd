<script lang="ts">
	import { page } from '$app/state';
</script>

<header class="mx-auto flex h-13 max-w-270 items-center justify-between px-5.5 text-sm">
	<nav aria-label="Primary" class="flex w-full items-center justify-between">
		<a class="rounded-lg font-semibold tracking-tight" href="#top">Notes Tracker</a>
		{#if page.data.user}
			<a class="text-secondary hover:text-base-content rounded-lg transition-colors" href="/app"
				>Open app</a
			>
		{:else}
			<a class="text-secondary hover:text-base-content rounded-lg transition-colors" href="/login"
				>Sign in</a
			>
		{/if}
	</nav>
</header>
