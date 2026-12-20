<script lang="ts">
	import { page } from '$app/state';
</script>

<header class="mx-auto flex h-14 max-w-[1120px] items-center px-6 text-sm">
	<nav aria-label="Primary" class="flex w-full items-center justify-between">
		<a class="rounded-lg text-base font-semibold" href="/">Notes Tracker</a>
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
