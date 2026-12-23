<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { isActive } from '#lib/quiet-ideas.ts';
	import { finishSave } from '#lib/save-form.ts';
	import { doneCount, nextStep } from '#lib/steps.ts';
	import { actionHref } from '#lib/view-query.ts';
	import StepTick from './StepTick.svelte';
	import type { Idea } from '#lib/types.ts';

	let { idea }: { idea: Idea } = $props();

	const next = $derived(nextStep(idea.steps));
	const editHref = $derived(`/app/ideas/${idea.id}#newStep`);

	let editing = $state(false);
	let saving = $state(false);
	let draft = $state('');
	// Ticking the last step off asks for another one straight away.
	let justDone = $state(false);

	// The links go to the edit page without JavaScript, or in a new tab.
	function edit(e: MouseEvent) {
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		draft = next?.text ?? '';
		justDone = false;
		editing = true;
	}

	function close() {
		editing = false;
	}
</script>

{#if editing}
	<form
		method="POST"
		action={actionHref(page.url, next ? 'editStep' : 'addStep')}
		class="flex items-center gap-1.5"
		{@attach (node) =>
			enhance(node, ({ cancel }) => {
				if (!next && draft.trim() === '') {
					cancel();
					close();
					return;
				}
				saving = true;
				return async (saved) => {
					await finishSave(saved);
					saving = false;
					if (saved.result.type === 'success') close();
				};
			}).destroy}
	>
		<input type="hidden" name="id" value={next?.id ?? idea.id} />
		<input
			class="bg-base-content/5 focus-visible:ring-primary h-8 min-w-0 flex-1 rounded-lg px-2 text-[0.8125rem] outline-none focus-visible:ring-2"
			name="text"
			type="text"
			bind:value={draft}
			placeholder={justDone ? "What's next?" : 'Next step'}
			aria-label="Next step"
			autocomplete="off"
			maxlength="200"
			readonly={saving}
			onkeydown={(e) => {
				if (e.key === 'Escape') close();
			}}
			onblur={() => {
				if (!saving && draft.trim() === (next?.text ?? '')) close();
			}}
			{@attach (node) => node.focus()}
		/>
		<button class="btn btn-primary btn-xs h-8 rounded-lg px-2.5" type="submit" disabled={saving}>
			Save
		</button>
	</form>
{:else if next && idea.stage !== 'shipped'}
	<div class="flex items-start gap-2 text-[0.8125rem] leading-snug">
		<form
			method="POST"
			action={actionHref(page.url, 'tickStep')}
			class="flex"
			{@attach (node) =>
				enhance(node, () => {
					saving = true;
					return async (saved) => {
						await finishSave(saved);
						saving = false;
						if (saved.result.type !== 'success' || next) return;
						draft = '';
						justDone = true;
						editing = true;
					};
				}).destroy}
		>
			<input type="hidden" name="id" value={next.id} />
			<input type="hidden" name="done" value="1" />
			<StepTick label="Mark next step done" disabled={saving} />
		</form>
		<a
			class="hover:text-primary min-w-0 flex-1 wrap-anywhere transition-colors"
			href={editHref}
			draggable="false"
			aria-label="Edit next step: {next.text}"
			onclick={edit}
		>
			{next.text}
		</a>
		{#if idea.steps.length > 1}
			<span
				class="text-secondary shrink-0 text-xs leading-[1.125rem] tabular-nums"
				title="{doneCount(idea.steps)} of {idea.steps.length} steps done"
			>
				{doneCount(idea.steps)}/{idea.steps.length}
			</span>
		{/if}
	</div>
{:else if isActive(idea.stage)}
	<a
		class="text-secondary hover:text-primary self-start text-[0.8125rem] transition-colors"
		href={editHref}
		draggable="false"
		onclick={edit}
	>
		Add a next step
	</a>
{/if}
