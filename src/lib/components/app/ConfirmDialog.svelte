<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';

	let {
		title,
		confirmLabel,
		action,
		triggerLabel,
		confirmParam = 'delete',
		children
	}: {
		title: string;
		confirmLabel: string;
		action: string;
		triggerLabel: string;
		confirmParam?: string;
		children?: Snippet;
	} = $props();

	let dialog: HTMLDialogElement | undefined = $state();
	let ready = $state(false);
	let busy = $state(false);

	onMount(() => (ready = true));

	// Without JavaScript the trigger is a link to ?confirm=<param>, which shows this inline step.
	const inlineConfirm = $derived(!ready && page.url.searchParams.get('confirm') === confirmParam);
	const cancelHref = $derived(page.url.pathname);
</script>

{#snippet confirmForm(cancel: Snippet)}
	<p class="font-medium">{title}</p>
	{@render children?.()}
	<form
		method="POST"
		{action}
		class="mt-4 flex gap-2"
		{@attach (node) =>
			enhance(node, () => {
				busy = true;
				return async ({ update }) => {
					await update();
					busy = false;
				};
			}).destroy}
	>
		<button class="btn btn-error rounded-full px-6" type="submit" disabled={busy}>
			{confirmLabel}
		</button>
		{@render cancel()}
	</form>
{/snippet}

{#snippet inlineCancel()}
	<a class="btn rounded-full px-6" href={cancelHref}>Cancel</a>
{/snippet}

{#snippet dialogCancel()}
	<!-- svelte-ignore a11y_autofocus -->
	<button class="btn rounded-full px-6" type="button" autofocus onclick={() => dialog?.close()}>
		Cancel
	</button>
{/snippet}

{#if inlineConfirm}
	<div class="bg-base-200 rounded-2xl p-5">{@render confirmForm(inlineCancel)}</div>
{:else if ready}
	<button
		class="btn btn-error btn-soft rounded-full px-6"
		type="button"
		onclick={() => dialog?.showModal()}
	>
		{triggerLabel}
	</button>
	<dialog bind:this={dialog} class="modal">
		<div class="modal-box bg-base-200 rounded-[28px]">{@render confirmForm(dialogCancel)}</div>
		<form method="dialog" class="modal-backdrop"><button aria-label="Close">close</button></form>
	</dialog>
{:else}
	<a class="btn btn-error btn-soft rounded-full px-6" href="?confirm={confirmParam}">
		{triggerLabel}
	</a>
{/if}
