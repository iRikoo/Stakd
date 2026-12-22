<script lang="ts">
	import { enhance } from '$app/forms';
	import { isActive } from '#lib/quiet-ideas.ts';
	import type { Idea } from '#lib/types.ts';

	let { idea, action }: { idea: Idea; action: string } = $props();

	let editing = $state(false);
	let saving = $state(false);
	let draft = $state('');
	// Ticking a step off asks for the following one straight away.
	let justDone = $state(false);

	const editHref = $derived(`/app/ideas/${idea.id}#nextStep`);

	// The links go to the edit page without JavaScript, or in a new tab.
	function edit(e: MouseEvent) {
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		draft = idea.nextStep ?? '';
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
		{action}
		class="flex items-center gap-1.5"
		{@attach (node) =>
			enhance(node, () => {
				saving = true;
				return async ({ result, update }) => {
					await update({ reset: false });
					saving = false;
					if (result.type === 'success') close();
				};
			}).destroy}
	>
		<input type="hidden" name="id" value={idea.id} />
		<input
			class="bg-base-content/5 focus-visible:ring-primary h-8 min-w-0 flex-1 rounded-lg px-2 text-[13px] outline-none focus-visible:ring-2"
			name="nextStep"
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
				if (!saving && draft.trim() === (idea.nextStep ?? '')) close();
			}}
			{@attach (node) => node.focus()}
		/>
		<button class="btn btn-primary btn-xs h-8 rounded-lg px-2.5" type="submit" disabled={saving}>
			Save
		</button>
	</form>
{:else if idea.nextStep && idea.stage !== 'shipped'}
	<div class="flex items-start gap-2 text-[13px] leading-snug">
		<form
			method="POST"
			{action}
			class="flex"
			{@attach (node) =>
				enhance(node, () => {
					saving = true;
					return async ({ result, update }) => {
						await update({ reset: false });
						saving = false;
						if (result.type !== 'success') return;
						draft = '';
						justDone = true;
						editing = true;
					};
				}).destroy}
		>
			<input type="hidden" name="id" value={idea.id} />
			<input type="hidden" name="nextStep" value="" />
			<button
				class="group/done -m-1.5 grid size-[30px] place-items-center"
				type="submit"
				aria-label="Mark next step done"
				title="Mark done"
				disabled={saving}
			>
				<span
					class="border-secondary group-hover/done:border-primary group-hover/done:text-primary grid size-4 place-items-center rounded-full border-[1.5px] text-transparent transition-colors"
				>
					<svg
						viewBox="0 0 24 24"
						class="size-2.5"
						fill="none"
						stroke="currentColor"
						stroke-width="4"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="m5 12.5 4.5 4.5L19 7.5" />
					</svg>
				</span>
			</button>
		</form>
		<a
			class="hover:text-primary min-w-0 wrap-anywhere transition-colors"
			href={editHref}
			aria-label="Edit next step: {idea.nextStep}"
			onclick={edit}
		>
			{idea.nextStep}
		</a>
	</div>
{:else if isActive(idea.stage)}
	<a
		class="text-secondary hover:text-primary self-start text-[13px] transition-colors"
		href={editHref}
		onclick={edit}
	>
		Add a next step
	</a>
{/if}
