<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import Icon from '#lib/components/Icon.svelte';
	import { pickOther } from '#lib/pick-other.ts';
	import { finishSave } from '#lib/save-form.ts';
	import type { Idea } from '#lib/types.ts';
	import IdeaTags from './IdeaTags.svelte';

	// Picks a random idea that hasn't been started, for when you don't know what to work on.
	let { ideas, stageAction }: { ideas: Idea[]; stageAction: string } = $props();

	let dialog: HTMLDialogElement | undefined = $state();
	let ready = $state(false);
	let pickedId = $state<string | null>(null);
	const picked = $derived(ideas.find((i) => i.id === pickedId) ?? null);

	onMount(() => (ready = true));

	function pick() {
		pickedId = pickOther(ideas, pickedId)?.id ?? null;
	}

	function open() {
		pick();
		dialog?.showModal();
	}
</script>

<button
	class="btn btn-sm bg-base-200 shrink-0 gap-2 rounded-full border-0 px-4"
	type="button"
	disabled={!ready}
	onclick={open}
>
	<Icon name="shuffle" class="text-primary size-4" stroke={1.75} />
	Surprise me
</button>

<dialog bind:this={dialog} class="modal" aria-labelledby="surprise-heading">
	<div class="modal-box bg-base-200 rounded-[1.75rem] p-6">
		<h2 id="surprise-heading" class="text-secondary text-sm">How about this one?</h2>
		{#if picked}
			{#key picked.id}
				<div class="fade-in mt-2 flex min-h-28 flex-col gap-2" aria-live="polite">
					<a
						class="text-2xl leading-tight font-semibold tracking-tight wrap-anywhere"
						href="/app/ideas/{picked.id}"
					>
						{picked.title}
					</a>
					{#if picked.body}
						<p class="text-secondary line-clamp-3 text-base wrap-anywhere">{picked.body}</p>
					{/if}
					<IdeaTags tags={picked.tags} />
				</div>
			{/key}
			<div class="mt-6 flex flex-wrap gap-2">
				<form
					method="POST"
					action={stageAction}
					{@attach (node) =>
						enhance(node, () => {
							// Close first, so the card can be seen moving to Exploring.
							dialog?.close();
							return (saved) => finishSave(saved);
						}).destroy}
				>
					<input type="hidden" name="id" value={picked.id} />
					<input type="hidden" name="stage" value="exploring" />
					<button class="btn btn-primary rounded-full px-6" type="submit">Start exploring</button>
				</form>
				{#if ideas.length > 1}
					<button class="btn bg-base-100 rounded-full border-0 px-6" type="button" onclick={pick}>
						Another one
					</button>
				{/if}
				<button
					class="btn btn-ghost rounded-full px-6"
					type="button"
					onclick={() => dialog?.close()}
				>
					Not now
				</button>
			</div>
		{/if}
	</div>
	<form method="dialog" class="modal-backdrop"><button aria-label="Close">close</button></form>
</dialog>
