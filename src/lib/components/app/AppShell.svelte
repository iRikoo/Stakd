<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import type { Theme } from '#lib/theme.ts';
	import { navSearch } from '#lib/nav-search.ts';
	import SearchBox from './SearchBox.svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import AppFooter from './AppFooter.svelte';

	let {
		userName,
		theme,
		children
	}: { userName: string; theme: Theme | null; children: Snippet } = $props();

	let busy = $state(false);
	let ready = $state(false);
	let signOutError = $state(false);
	// On a phone the search row starts open when a search is active, until the user toggles it.
	let toggled = $state<boolean | null>(null);
	const hasQuery = $derived(navSearch(page.url, page.route.id).q !== '');
	const searchOpen = $derived(toggled ?? hasQuery);

	onMount(() => (ready = true));

	const path = $derived(page.url.pathname);
	const wide = $derived(
		page.route.id === '/app' || page.route.id === '/app/projects/[id]'
	);
	// Only `main` changes width between pages; the header always uses the wide width so the
	// brand and nav stay put when switching tabs.
	const width = $derived(wide ? 'max-w-[1280px]' : 'max-w-[720px]');
	const links = $derived([
		{ href: '/app', label: 'Board', icon: 'board', active: path === '/app' },
		{
			href: '/app/list',
			label: 'List',
			icon: 'list',
			active: path === '/app/list' || path.startsWith('/app/ideas')
		},
		{ href: '/app/inbox', label: 'Inbox', icon: 'inbox', active: path === '/app/inbox' },
		{ href: '/app/projects', label: 'Projects', icon: 'projects', active: path.startsWith('/app/projects') }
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

<div
	class="bg-base-100 text-base-content flex min-h-screen flex-col overflow-x-clip text-[17px] leading-[1.47]"
>
	<header class="border-base-300 border-b">
		<div class="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2">
			<a class="rounded-lg text-sm font-semibold tracking-tight" href="/app">StackNote</a>
			<nav
				class="order-last flex w-full items-center gap-1 overflow-x-auto text-sm sm:order-none sm:w-auto"
				aria-label="Main"
			>
				{#each links as link (link.href)}
					<a
						class="relative inline-flex h-8 items-center gap-2 rounded-lg px-2 whitespace-nowrap sm:px-3 transition-colors {link.active
							? 'text-base-content font-semibold after:bg-primary after:absolute after:inset-x-2 after:bottom-0 sm:after:inset-x-3 after:h-0.5 after:rounded-full'
							: 'text-secondary hover:bg-base-200 hover:text-base-content'}"
						href={link.href}
						aria-current={link.active ? 'page' : undefined}
					>
						<svg
							viewBox="0 0 24 24"
							class="size-4 shrink-0"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							{#if link.icon === 'board'}
								<rect x="3" y="4" width="5" height="16" rx="1.5" />
								<rect x="10" y="4" width="5" height="10" rx="1.5" />
								<rect x="17" y="4" width="4" height="13" rx="1.5" />
							{:else if link.icon === 'list'}
								<path d="M9 6h11M9 12h11M9 18h11" />
								<path d="M4 6h.01M4 12h.01M4 18h.01" />
							{:else if link.icon === 'inbox'}
								<path d="M22 12h-6l-2 3h-4l-2-3H2" />
								<path d="M5.5 5.5 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.5A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.5z" />
							{:else}
								<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
							{/if}
						</svg>
						{link.label}
					</a>
				{/each}
			</nav>
			<!-- Below sm the group dissolves into the header row, so the search can take its own row. -->
			<div class="contents items-center gap-3 sm:ml-auto sm:flex">
				<SearchBox open={searchOpen} />
				{#snippet searchIcon()}
					<svg
						viewBox="0 0 24 24"
						class="size-4"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linecap="round"
						aria-hidden="true"
					>
						<circle cx="11" cy="11" r="7" />
						<path d="m20 20-3.5-3.5" />
					</svg>
				{/snippet}
				<button
					class="btn btn-sm btn-circle btn-ghost ml-auto sm:hidden {ready ? '' : 'hidden'}"
					type="button"
					aria-label="Search"
					aria-expanded={searchOpen}
					aria-controls="nav-search"
					onclick={() => (toggled = !searchOpen)}
				>
					{@render searchIcon()}
				</button>
				<noscript>
					<a
						class="btn btn-sm btn-circle btn-ghost ml-auto sm:hidden"
						href="#nav-search"
						aria-label="Search">{@render searchIcon()}</a
					>
				</noscript>
				<a
					class="btn btn-sm btn-circle btn-ghost {path === '/app/guide' ? 'bg-base-200' : ''}"
					href="/app/guide"
					aria-label="Guide"
					title="Guide"
					aria-current={path === '/app/guide' ? 'page' : undefined}
				>
					<svg
						viewBox="0 0 24 24"
						class="size-4"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<circle cx="12" cy="12" r="9" />
						<path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6" />
						<path d="M12 17h.01" />
					</svg>
				</a>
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
			<p role="alert" class="text-error px-5 pb-2 text-sm">
				Couldn't sign out. Try again.
			</p>
		{/if}
	</header>
	<main class="mx-auto w-full {width} flex-1 px-5 py-8">
		{@render children()}
	</main>
	<AppFooter />
</div>
