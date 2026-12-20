<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import type { Theme } from '#lib/theme.ts';
	import ThemeToggle from './ThemeToggle.svelte';

	let {
		userName,
		theme,
		children
	}: { userName: string; theme: Theme | null; children: Snippet } = $props();

	let busy = $state(false);
	let ready = $state(false);
	let signOutError = $state(false);

	onMount(() => (ready = true));

	const path = $derived(page.url.pathname);
	const onIdeas = $derived(path === '/app' || path.startsWith('/app/ideas'));
	const onProjects = $derived(path.startsWith('/app/projects'));

	async function signOut() {
		busy = true;
		signOutError = false;
		try {
			const { error } = await authClient.signOut();
			if (error) {
				signOutError = true;
				return;
			}
			await goto('/', { invalidateAll: true });
		} catch {
			signOutError = true;
		} finally {
			busy = false;
		}
	}
</script>

<div class="bg-base-100 text-base-content min-h-screen overflow-x-clip text-[17px] leading-[1.47]">
	<header class="border-base-300 border-b">
		<div class="mx-auto flex max-w-[720px] flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
			<a class="rounded-lg text-sm font-semibold tracking-tight" href="/app">Notes Tracker</a>
			<nav class="flex items-center gap-1 text-sm" aria-label="Main">
				<a
					class="rounded-full px-3 py-1 {onIdeas ? 'bg-base-200 font-semibold' : 'text-secondary'}"
					href="/app"
					aria-current={onIdeas ? 'page' : undefined}>Ideas</a
				>
				<a
					class="rounded-full px-3 py-1 {onProjects ? 'bg-base-200 font-semibold' : 'text-secondary'}"
					href="/app/projects"
					aria-current={onProjects ? 'page' : undefined}>Projects</a
				>
			</nav>
			<div class="ml-auto flex items-center gap-3">
				<ThemeToggle stored={theme} />
				<span class="text-secondary max-w-[10rem] truncate text-sm">{userName}</span>
				<button
					class="btn btn-sm rounded-full px-4"
					type="button"
					onclick={signOut}
					disabled={!ready || busy}>Sign out</button
				>
			</div>
		</div>
		{#if signOutError}
			<p role="alert" class="text-error mx-auto max-w-[720px] px-5 pb-2 text-sm">
				Couldn't sign out. Try again.
			</p>
		{/if}
	</header>
	<main class="mx-auto w-full max-w-[720px] px-5 py-8">
		{@render children()}
	</main>
</div>
