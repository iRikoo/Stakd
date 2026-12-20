<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Board from '#lib/components/app/Board.svelte';
	import ConfirmDialog from '#lib/components/app/ConfirmDialog.svelte';
	import QuickAdd from '#lib/components/app/QuickAdd.svelte';
	import SearchBox from '#lib/components/app/SearchBox.svelte';
	import { actionHref } from '#lib/view-query.ts';

	let { data, form } = $props();

	const createError = $derived(form?.action === 'create' ? String(form.message) : undefined);
	const stageError = $derived(form?.action === 'stage' ? String(form.message) : undefined);
	const renameError = $derived(form?.action === 'rename' ? String(form.message) : undefined);
	const renameValue = $derived(
		form?.action === 'rename' && form.values ? form.values.name : data.project.name
	);
</script>

<svelte:head>
	<title>{data.project.name} · Notes Tracker</title>
</svelte:head>

<a class="text-secondary text-sm" href="/app/projects">Back to projects</a>
<div class="mt-3 mb-7 flex flex-col gap-2">
	<h1 class="text-[32px] leading-[1.15] font-bold tracking-[-0.03em] wrap-anywhere">
		{data.project.name}
	</h1>
</div>

<form
	method="POST"
	action={actionHref(page.url, 'rename')}
	class="mb-2 flex gap-2"
	{@attach (node) => enhance(node, () => async ({ update }) => update({ reset: false })).destroy}
>
	<input
		class="input bg-base-200 h-11 min-w-0 flex-1 rounded-full border-0 px-5"
		name="name"
		type="text"
		aria-label="Project name"
		value={renameValue}
		maxlength="100"
		aria-invalid={renameError ? 'true' : undefined}
	/>
	<button class="btn h-11 rounded-full px-5" type="submit">Rename</button>
</form>
{#if renameError}
	<p role="alert" class="text-error mb-4 px-5 text-sm">{renameError}</p>
{/if}

<div class="mt-6 mb-6 flex flex-col gap-3">
	<QuickAdd action={actionHref(page.url, 'create')} error={createError} />
	<SearchBox q={data.q} />
</div>

{#if stageError}
	<p role="alert" class="text-error mb-3 px-5 text-sm">{stageError}</p>
{/if}

<Board ideas={data.ideas} showProject={false} />

<div class="border-base-300 mt-10 border-t pt-6">
	<ConfirmDialog
		title="Delete this project? Its ideas move to the Inbox."
		confirmLabel="Delete"
		action="?/delete"
		triggerLabel="Delete project"
	/>
</div>
