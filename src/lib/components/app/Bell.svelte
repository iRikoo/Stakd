<script lang="ts">
	import { invalidate } from '$app/navigation';
	import Icon from '#lib/components/Icon.svelte';
	import { menu } from '#lib/menu.ts';
	import type { Notice } from '#lib/notices.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import { STAGE_LABELS } from '#lib/stages.ts';

	let { items }: { items: Notice[] } = $props();

	let details: HTMLDetailsElement | undefined = $state();
	let panel: HTMLElement | undefined = $state();
	let busy = $state(false);
	let failed = $state(false);

	const label = $derived(
		items.length === 0 ? 'Notifications' : `Notifications: ${items.length} new`
	);

	// Without JavaScript the form posts by itself and comes back to this page.
	async function dismiss(e: SubmitEvent & { currentTarget: HTMLFormElement }) {
		e.preventDefault();
		if (busy) return;
		busy = true;
		failed = false;
		try {
			const res = await fetch('/app/notices', {
				method: 'POST',
				body: new FormData(e.currentTarget),
				headers: { accept: 'application/json' }
			});
			if (!res.ok) throw new Error(`Dismiss failed: ${res.status}`);
			await invalidate('app:notices');
			// The button that had focus is gone; stay in the list.
			panel?.focus();
		} catch {
			failed = true;
		} finally {
			busy = false;
		}
	}
</script>

<!-- Below sm the panel is placed against the header row instead, so it can use the full width. -->
<details class="sm:relative" bind:this={details} {@attach menu}>
	<summary
		class="btn btn-sm btn-circle btn-ghost relative list-none [&::-webkit-details-marker]:hidden"
		aria-label={label}
		title="Notifications"
	>
		<Icon name="bell" />
		{#if items.length > 0}
			<span
				class="bg-primary text-primary-content absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[0.625rem] leading-none font-semibold tabular-nums"
				data-testid="bell-count"
				aria-hidden="true"
			>
				{items.length > 9 ? '9+' : items.length}
			</span>
		{/if}
	</summary>
	<div
		bind:this={panel}
		tabindex="-1"
		role="region"
		aria-label="Notifications"
		class="border-base-content/10 absolute inset-x-5 top-12 z-30 rounded-2xl border bg-(--card-surface) text-sm shadow-lg outline-none sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-88"
	>
		<div class="flex h-12 items-center justify-between gap-3 pr-2 pl-4">
			<h2 class="font-medium">Notifications</h2>
			{#if items.length > 1}
				<form method="POST" action="/app/notices" onsubmit={dismiss}>
					{#each items as { id } (id)}
						<input type="hidden" name="id" value={id} />
					{/each}
					<button
						class="text-secondary hover:bg-base-content/5 hover:text-base-content h-8 rounded-lg px-2 transition-colors"
						type="submit"
					>
						Dismiss all
					</button>
				</form>
			{/if}
		</div>
		{#if failed}
			<p role="alert" class="text-error px-4 pb-2">Couldn't dismiss. Try again.</p>
		{/if}
		{#if items.length === 0}
			<p class="text-secondary px-4 pb-4">
				Nothing right now. You'll see a reminder here when an idea goes quiet, needs a next step or
				is ready to ship.
			</p>
		{:else}
			<ul class="max-h-[min(24rem,60vh)] overflow-y-auto px-1.5 pb-1.5">
				{#each items as { id, title, stage, text, href } (id)}
					<li class="hover:bg-base-content/5 flex items-center gap-1 rounded-xl transition-colors">
						<a
							class="flex min-w-0 flex-1 items-start gap-3 py-2.5 pl-2.5"
							{href}
							onclick={() => {
								if (details) details.open = false;
							}}
						>
							<span
								class="mt-[0.3125rem] size-2.5 shrink-0 rounded-full"
								style:background-color={stageColor[stage]}
								title={STAGE_LABELS[stage]}
							></span>
							<span class="min-w-0 flex-1">
								<span class="block truncate font-medium">{title}</span>
								<span class="text-secondary block">{text}</span>
							</span>
						</a>
						<form method="POST" action="/app/notices" class="flex" onsubmit={dismiss}>
							<input type="hidden" name="id" value={id} />
							<button
								class="btn btn-sm btn-circle btn-ghost text-secondary mr-1"
								type="submit"
								aria-label="Dismiss: {title}"
								title="Dismiss"
							>
								<Icon name="close" class="size-3.5" />
							</button>
						</form>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</details>
