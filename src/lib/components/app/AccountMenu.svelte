<script lang="ts">
	import { closeMenu, menu } from '#lib/menu.ts';
	import Avatar from './Avatar.svelte';

	let {
		name,
		email,
		current,
		disabled,
		onsignout
	}: {
		name: string;
		email: string;
		current: boolean;
		disabled: boolean;
		onsignout: () => void;
	} = $props();

	let details: HTMLDetailsElement | undefined = $state();

	const item =
		'hover:bg-base-content/5 flex h-9 w-full items-center rounded-xl px-2.5 text-left transition-colors';
</script>

<details class="relative" bind:this={details} {@attach menu}>
	<summary
		class="btn btn-sm btn-circle btn-ghost list-none [&::-webkit-details-marker]:hidden {current
			? 'ring-primary ring-2'
			: ''}"
		aria-label="Account: {name}"
		title="Account"
	>
		<Avatar {name} class="size-7 text-[0.8125rem]" />
	</summary>
	<div
		class="border-base-content/10 absolute top-full right-0 z-30 mt-2 w-60 rounded-2xl border bg-(--card-surface) p-1.5 text-sm shadow-lg"
	>
		<div class="border-base-content/10 mb-1.5 border-b px-2.5 pt-1.5 pb-2.5">
			<p class="truncate font-medium">{name}</p>
			<p class="text-secondary truncate" title={email}>{email}</p>
		</div>
		<a
			class="{item} {current ? 'font-medium' : ''}"
			href="/app/profile"
			aria-current={current ? 'page' : undefined}
			onclick={() => closeMenu(details)}
		>
			Profile
		</a>
		<button class={item} type="button" onclick={onsignout} {disabled}>Sign out</button>
	</div>
</details>
