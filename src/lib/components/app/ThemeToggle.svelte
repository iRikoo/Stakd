<script lang="ts">
	import { THEME_COOKIE, type Theme, type ThemeChoice } from '#lib/theme.ts';

	let { stored }: { stored: Theme | null } = $props();

	const choices: { id: ThemeChoice; label: string }[] = [
		{ id: 'system', label: 'System' },
		{ id: 'light', label: 'Light' },
		{ id: 'dark', label: 'Dark' }
	];

	// In the browser <html> has the live choice. `stored` is from the last server load, so after a
	// client-side navigation it can be older than a choice made on another page.
	function initial(): ThemeChoice {
		if (typeof document === 'undefined') return stored ?? 'system';
		const live = document.documentElement.dataset.theme;
		return live === 'notes-dark' ? 'dark' : live === 'notes-light' ? 'light' : 'system';
	}

	let current = $derived<ThemeChoice>(initial());
	let open = $state(false);
	let menu: HTMLDetailsElement | undefined = $state();
	let trigger: HTMLElement | undefined = $state();

	function choose(e: MouseEvent, choice: ThemeChoice) {
		e.preventDefault();
		current = choice;
		const root = document.documentElement;
		const flags = `path=/; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
		if (choice === 'system') {
			delete root.dataset.theme;
			document.cookie = `${THEME_COOKIE}=; max-age=0; ${flags}`;
		} else {
			root.dataset.theme = `notes-${choice}`;
			document.cookie = `${THEME_COOKIE}=${choice}; max-age=31536000; ${flags}`;
		}
		close();
	}

	// `open` follows the <details> through its `toggle` event, which fires a moment after the menu
	// opens. Read and set the element itself, so closing right after opening isn't missed.
	function close() {
		if (menu) menu.open = false;
		open = false;
		trigger?.focus();
	}

	const outside = (target: EventTarget | null) => target instanceof Node && !menu?.contains(target);
</script>

<svelte:document
	onclick={(e) => {
		if (menu?.open && outside(e.target)) menu.open = false;
	}}
	onkeydown={(e) => {
		if (menu?.open && e.key === 'Escape') close();
	}}
/>

{#snippet icon(choice: ThemeChoice, cls: string)}
	<svg
		viewBox="0 0 24 24"
		class="{cls} size-4 shrink-0"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		{#if choice === 'light'}
			<circle cx="12" cy="12" r="4" />
			<path
				d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
			/>
		{:else if choice === 'dark'}
			<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
		{:else}
			<rect x="3" y="4" width="18" height="12" rx="2" />
			<path d="M8 20h8M12 16v4" />
		{/if}
	</svg>
{/snippet}

<!-- A native <details> and form, so the menu also works without JavaScript. -->
<details
	class="relative"
	bind:this={menu}
	bind:open
	onfocusout={(e) => {
		if (menu && outside(e.relatedTarget)) menu.open = false;
	}}
>
	<summary
		bind:this={trigger}
		class="btn btn-sm btn-circle btn-ghost list-none [&::-webkit-details-marker]:hidden"
		aria-label="Theme: {current}"
		title="Theme"
	>
		{#key current}
			{@render icon(current, 'spin-in')}
		{/key}
	</summary>
	<form
		method="POST"
		action="/theme"
		class="border-base-content/10 absolute top-full right-0 z-30 mt-2 flex w-36 flex-col gap-0.5 rounded-2xl border bg-(--card-surface) p-1.5 text-sm shadow-lg"
	>
		{#each choices as c (c.id)}
			<button
				class="hover:bg-base-content/5 flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-left transition-colors {current ===
				c.id
					? 'font-medium'
					: 'text-secondary hover:text-base-content'}"
				type="submit"
				name="theme"
				value={c.id}
				aria-pressed={current === c.id}
				onclick={(e) => choose(e, c.id)}
			>
				{@render icon(c.id, '')}
				{c.label}
				{#if current === c.id}
					<svg
						viewBox="0 0 24 24"
						class="text-primary ml-auto size-4"
						fill="none"
						stroke="currentColor"
						stroke-width="2.5"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="m5 12.5 4.5 4.5L19 7.5" />
					</svg>
				{/if}
			</button>
		{/each}
	</form>
</details>
