<script lang="ts">
	import { onMount } from 'svelte';
	import { THEME_COOKIE, type Theme } from '#lib/theme.ts';

	let { stored }: { stored: Theme | null } = $props();

	// null until mounted, when there is no stored choice: the system setting isn't known yet.
	let override = $state<Theme | null>(null);
	let system = $state<Theme | null>(null);

	onMount(() => {
		system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	});

	const current = $derived<Theme | null>(override ?? stored ?? system);
	const next = $derived<Theme>(current === 'dark' ? 'light' : 'dark');

	function toggle(e: MouseEvent) {
		if (!current) return;
		e.preventDefault();
		// Read `next` once: it is derived from `override`, so it flips as soon as `override` changes.
		const theme = next;
		override = theme;
		document.documentElement.dataset.theme = `notes-${theme}`;
		document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
	}
</script>

<form method="POST" action="/theme">
	<input type="hidden" name="theme" value={next} />
	<button
		class="btn btn-sm btn-circle btn-ghost"
		type="submit"
		aria-label={next === 'dark' ? 'Switch to dark theme' : 'Switch to light theme'}
		onclick={toggle}
	>
		{#if current === 'dark'}
			<svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
				<circle cx="12" cy="12" r="4" />
				<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
			</svg>
		{:else if current === 'light'}
			<svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
			</svg>
		{:else}
			<svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
				<circle cx="12" cy="12" r="8" />
			</svg>
		{/if}
	</button>
</form>
