<script lang="ts">
	import { applyAction, enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { doneCount } from '#lib/steps.ts';
	import StepTick from './StepTick.svelte';
	import type { Idea } from '#lib/types.ts';

	// `failure` is the message from a native (no-JS) post.
	let { idea, failure }: { idea: Idea; failure?: string } = $props();

	let busy = $state(false);
	let problem = $state<string | null>(null);
	let draft = $state('');
	const message = $derived(problem ?? failure);
	const done = $derived(doneCount(idea.steps));

	// Steps save on their own, so the result stays here: the idea form above may hold unsaved text.
	function save(node: HTMLFormElement, onSaved?: () => void) {
		return enhance(node, () => {
			busy = true;
			return async ({ result }) => {
				if (result.type === 'success') {
					problem = null;
					onSaved?.();
					await invalidateAll();
				} else if (result.type === 'failure') {
					problem = String(result.data?.message ?? "Couldn't save the step. Try again.");
				} else {
					await applyAction(result);
				}
				busy = false;
			};
		}).destroy;
	}
</script>

<section aria-labelledby="steps-heading">
	<div class="mb-2 flex items-baseline justify-between gap-4">
		<h2 id="steps-heading" class="text-secondary text-sm">Steps</h2>
		{#if idea.steps.length > 0}
			<p class="text-secondary text-sm tabular-nums" data-testid="steps-progress">
				{done} of {idea.steps.length} done
			</p>
		{/if}
	</div>
	<div class="bg-base-200 rounded-2xl px-5 py-2">
		{#if idea.steps.length > 0}
			<ul class="divide-base-content/10 divide-y">
				{#each idea.steps as step (step.id)}
					<li class="flex items-center gap-3">
						<form method="POST" action="?/tickStep" class="flex" {@attach (node) => save(node)}>
							<input type="hidden" name="id" value={step.id} />
							<input type="hidden" name="done" value={step.done ? '' : '1'} />
							<StepTick
								done={step.done}
								label="{step.done ? 'Mark not done' : 'Mark done'}: {step.text}"
								disabled={busy}
							/>
						</form>
						<form
							method="POST"
							action="?/editStep"
							class="min-w-0 flex-1"
							{@attach (node) => save(node)}
						>
							<input type="hidden" name="id" value={step.id} />
							<input
								class="focus-visible:ring-primary -mx-2 h-9 w-[calc(100%+1rem)] rounded-lg bg-transparent px-2 text-base outline-none focus-visible:ring-2 {step.done
									? 'text-secondary line-through'
									: ''}"
								name="text"
								type="text"
								value={step.text}
								aria-label="Step: {step.text}"
								autocomplete="off"
								maxlength="200"
								onchange={(e) => e.currentTarget.form?.requestSubmit()}
							/>
						</form>
						<form method="POST" action="?/deleteStep" class="flex" {@attach (node) => save(node)}>
							<input type="hidden" name="id" value={step.id} />
							<button
								class="text-secondary hover:text-base-content -mr-2 grid size-8 place-items-center rounded-full transition-colors"
								type="submit"
								aria-label="Remove step: {step.text}"
								title="Remove"
								disabled={busy}
							>
								<svg
									viewBox="0 0 24 24"
									class="size-3.5"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									aria-hidden="true"
								>
									<path d="M6 6l12 12M18 6 6 18" />
								</svg>
							</button>
						</form>
					</li>
				{/each}
			</ul>
		{/if}
		<form
			method="POST"
			action="?/addStep"
			class="flex items-center gap-3 {idea.steps.length > 0
				? 'border-base-content/10 border-t'
				: ''}"
			{@attach (node) => save(node, () => (draft = ''))}
		>
			<input type="hidden" name="id" value={idea.id} />
			<input
				id="newStep"
				class="focus-visible:ring-primary my-1 -ml-2 h-9 min-w-0 flex-1 scroll-mt-20 rounded-lg bg-transparent px-2 text-base outline-none focus-visible:ring-2"
				name="text"
				type="text"
				bind:value={draft}
				placeholder={idea.steps.length > 0 ? 'Add another step' : 'Add the first step'}
				aria-label="New step"
				autocomplete="off"
				maxlength="200"
			/>
			<button
				class="btn btn-sm bg-base-100 rounded-full border-0 px-4"
				type="submit"
				disabled={busy}
			>
				Add
			</button>
		</form>
	</div>
	{#if message}
		<p role="alert" class="text-error mt-2 text-sm">{message}</p>
	{/if}
</section>
