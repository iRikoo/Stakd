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
	const wide = $derived(
		page.route.id === '/app' || page.route.id === '/app/projects/[id]'
	);
	const width = $derived(wide ? 'max-w-[1100px]' : 'max-w-[720px]');
	const links = $derived([
		{ href: '/app', label: 'Board', active: path === '/app' },
		{
			href: '/app/list',
			label: 'List',
			active: path === '/app/list' || path.startsWith('/app/ideas')
		},
		{ href: '/app/inbox', label: 'Inbox', active: path === '/app/inbox' },
		{ href: '/app/projects', label: 'Projects', active: path.startsWith('/app/projects') }
	]);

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
		<div class="mx-auto flex {width} flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
			<a class="rounded-lg text-sm font-semibold tracking-tight" href="/app">Notes Tracker</a>
			<nav
				class="order-last -my-1 flex w-full items-center gap-1 overflow-x-auto py-1 text-sm sm:order-none sm:w-auto"
				aria-label="Main"
			>
				{#each links as link (link.href)}
					<a
						class="rounded-full px-3 py-1 whitespace-nowrap {link.active
							? 'bg-base-200 font-semibold'
							: 'text-secondary'}"
						href={link.href}
						aria-current={link.active ? 'page' : undefined}>{link.label}</a
					>
				{/each}
			</nav>
			<div class="ml-auto flex items-center gap-3">
				<ThemeToggle stored={theme} />
				<span class="text-secondary hidden max-w-[10rem] truncate text-sm sm:inline">{userName}</span>
				<button
					class="btn btn-sm rounded-full px-4"
					type="button"
					onclick={signOut}
					disabled={!ready || busy}>Sign out</button
				>
			</div>
		</div>
		{#if signOutError}
			<p role="alert" class="text-error mx-auto {width} px-5 pb-2 text-sm">
				Couldn't sign out. Try again.
			</p>
		{/if}
	</header>
	<main class="mx-auto w-full {width} px-5 py-8">
		{@render children()}
	</main>
</div>
