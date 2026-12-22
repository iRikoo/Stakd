<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import type { Theme } from '#lib/theme.ts';
	import { navSearch } from '#lib/nav-search.ts';
	import Icon, { type IconName } from '#lib/components/Icon.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import type { Notice } from '#lib/notices.ts';
	import Bell from './Bell.svelte';
	import SearchBox from './SearchBox.svelte';
	import AppFooter from './AppFooter.svelte';

	let {
		userName,
		theme,
		notices,
		children
	}: { userName: string; theme: Theme | null; notices: Notice[]; children: Snippet } = $props();

	let busy = $state(false);
	let ready = $state(false);
	let signOutError = $state(false);
	// Below lg the search row starts open when a search is active, until the user toggles it.
	let toggled = $state<boolean | null>(null);
	const hasQuery = $derived(navSearch(page.url, page.route.id).q !== '');
	const searchOpen = $derived(toggled ?? hasQuery);

	onMount(() => (ready = true));

	const path = $derived(page.url.pathname);
	const wide = $derived(page.route.id === '/app' || page.route.id === '/app/projects/[id]');
	// Only `main` changes width between pages; the header always uses the wide width so the
	// brand and nav stay put when switching tabs.
	const width = $derived(wide ? 'max-w-[1680px]' : 'max-w-[960px]');
	const links: { href: string; label: string; icon: IconName; active: boolean }[] = $derived([
		{ href: '/app', label: 'Board', icon: 'board', active: path === '/app' },
		{
			href: '/app/list',
			label: 'List',
			icon: 'list',
			active: path === '/app/list' || path.startsWith('/app/ideas')
		},
		{ href: '/app/inbox', label: 'Inbox', icon: 'inbox', active: path === '/app/inbox' },
		{
			href: '/app/projects',
			label: 'Projects',
			icon: 'folder',
			active: path.startsWith('/app/projects')
		},
		{ href: '/app/shipped', label: 'Shipped', icon: 'rocket', active: path === '/app/shipped' }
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
	<header class="header-in border-base-300 border-b">
		<!--
			The row fills up as the window widens: tabs join it at md, the search box replaces its
			icon and the tabs gain icons at lg, and the name shows at xl. Below md the tabs take their own row.
		-->
		<div
			class="relative flex min-h-14 flex-wrap items-center gap-x-1 gap-y-1 px-5 py-2 max-[359px]:gap-x-0 sm:gap-x-2 lg:gap-x-4"
		>
			<a
				class="mr-auto rounded-lg text-sm font-semibold tracking-tight md:mr-2 lg:mr-0"
				href="/app"
			>
				StackNote
			</a>
			<nav
				class="order-last flex w-full items-center gap-1 overflow-x-auto text-sm md:order-none md:mr-auto md:w-auto"
				aria-label="Main"
			>
				{#each links as link (link.href)}
					<a
						class="nav-link inline-flex h-8 items-center gap-1.5 rounded-full px-2 max-[359px]:px-1 font-medium whitespace-nowrap sm:gap-2 sm:px-3 transition-colors {link.active
							? 'bg-primary/15 text-base-content'
							: 'text-secondary hover:bg-base-200 hover:text-base-content'}"
						href={link.href}
						aria-current={link.active ? 'page' : undefined}
					>
						<Icon
							name={link.icon}
							class="hidden size-4 shrink-0 lg:block {link.active ? 'text-primary' : ''}"
							stroke={1.5}
						/>
						{link.label}
					</a>
				{/each}
			</nav>
			<!-- Below lg the group dissolves into the header row, so the search can take its own row. -->
			<div class="contents items-center gap-3 lg:flex">
				<SearchBox open={searchOpen} />
				<button
					class="btn btn-sm btn-circle btn-ghost lg:hidden {ready ? '' : 'hidden'}"
					type="button"
					aria-label="Search"
					aria-expanded={searchOpen}
					aria-controls="nav-search"
					onclick={() => (toggled = !searchOpen)}
				>
					<Icon name="search" stroke={1.5} />
				</button>
				<noscript>
					<a
						class="btn btn-sm btn-circle btn-ghost lg:hidden"
						href="#nav-search"
						aria-label="Search"
					>
						<Icon name="search" stroke={1.5} />
					</a>
				</noscript>
				<Bell items={notices} />
				<a
					class="btn btn-sm btn-circle btn-ghost {path === '/app/guide'
						? 'bg-primary/15 text-primary'
						: ''}"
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
				<span class="text-secondary hidden max-w-[10rem] truncate text-sm xl:inline">
					{userName}
				</span>
				<button
					class="btn btn-sm rounded-full px-3 whitespace-nowrap max-[359px]:px-2 sm:px-4"
					type="button"
					onclick={signOut}
					disabled={!ready || busy}
				>
					Sign out
				</button>
			</div>
		</div>
		{#if signOutError}
			<p role="alert" class="text-error px-5 pb-2 text-sm">Couldn't sign out. Try again.</p>
		{/if}
	</header>
	<main class="mx-auto w-full {width} flex-1 px-5 py-8">
		{#key path}
			<div class="page-in">{@render children()}</div>
		{/key}
	</main>
	<AppFooter />
</div>
