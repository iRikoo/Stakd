<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmDialog from '#lib/components/app/ConfirmDialog.svelte';
	import IdeaRow from '#lib/components/app/IdeaRow.svelte';
	import QuickAdd from '#lib/components/app/QuickAdd.svelte';

	let { data, form } = $props();

	const createError = $derived(form?.action === 'create' ? String(form.message) : undefined);
	const stageError = $derived(form?.action === 'stage' ? String(form.message) : undefined);
	const renameError = $derived(form?.action === 'rename' ? String(form.message) : undefined);
</script>

<svelte:head>
	<title>{data.project.name} · Notes Tracker</title>
</svelte:head>

<a class="text-secondary text-sm" href="/app/projects">Back to projects</a>
<div class="mt-3 mb-7">
	<h1 class="text-[32px] leading-[1.15] font-bold tracking-[-0.03em] wrap-anywhere">
		{data.project.name}
	</h1>
</div>

<form
	method="POST"
	action="?/rename"
	class="mb-8 flex gap-2"
	{@attach (node) => enhance(node, () => async ({ update }) => update({ reset: false })).destroy}
>
	<input
		class="input bg-base-200 h-11 min-w-0 flex-1 rounded-full border-0 px-5"
		name="name"
		type="text"
		aria-label="Project name"
		value={data.project.name}
		maxlength="100"
		aria-invalid={renameError ? 'true' : undefined}
	/>
	<button class="btn h-11 rounded-full px-5" type="submit">Rename</button>
</form>
{#if renameError}
	<p role="alert" class="text-error -mt-6 mb-6 px-5 text-sm">{renameError}</p>
{/if}

<QuickAdd action="?/create" error={createError} />

{#if stageError}
	<p role="alert" class="text-error mt-3 px-5 text-sm">{stageError}</p>
{/if}

{#if data.ideas.length === 0}
	<p class="text-secondary mt-8 text-center">No ideas yet. Add your first one above.</p>
{:else}
	<ul class="mt-6 flex flex-col gap-2.5">
		{#each data.ideas as idea (idea.id)}
			<IdeaRow {idea} projectName={data.project.name} stageAction="?/stage" />
		{/each}
	</ul>
{/if}

<div class="border-base-300 mt-10 border-t pt-6">
	<ConfirmDialog
		title="Delete this project? Its ideas move to the Inbox."
		confirmLabel="Delete"
		action="?/delete"
		triggerLabel="Delete project"
	/>
</div>
