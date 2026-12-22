<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import BackLink from '#lib/components/BackLink.svelte';
	import Board from '#lib/components/app/Board.svelte';
	import ConfirmDialog from '#lib/components/app/ConfirmDialog.svelte';
	import QuickAdd from '#lib/components/app/QuickAdd.svelte';
	import PageHeader from '#lib/components/app/PageHeader.svelte';
	import { actionHref } from '#lib/view-query.ts';

	let { data, form } = $props();

	const createError = $derived(form?.action === 'create' ? String(form.message) : undefined);
	const cardError = $derived(
		form?.action === 'stage' || form?.action === 'nextStep' ? String(form.message) : undefined
	);
	const renameError = $derived(form?.action === 'rename' ? String(form.message) : undefined);
	const renameValue = $derived(
		form?.action === 'rename' && form.values ? form.values.name : data.project.name
	);
</script>

<svelte:head>
	<title>{data.project.name} · StackNote</title>
</svelte:head>

<BackLink href="/app/projects" label="Back to projects" />
<div class="mt-3 flex flex-col md:flex-row md:items-start md:gap-6">
	<div class="min-w-0 flex-1">
		<PageHeader title={data.project.name} />
	</div>

	<div class="mb-6 md:w-80 md:shrink-0">
		<form
			method="POST"
			action={actionHref(page.url, 'rename')}
			class="flex gap-2"
			{@attach (node) =>
				enhance(
					node,
					() =>
						async ({ update }) =>
							update({ reset: false })
				).destroy}
		>
			<input
				class="input bg-base-200 h-10 min-w-0 flex-1 rounded-full border-0 px-4"
				name="name"
				type="text"
				aria-label="Project name"
				value={renameValue}
				maxlength="100"
				aria-invalid={renameError ? 'true' : undefined}
			/>
			<button class="btn h-10 rounded-full px-5" type="submit">Rename</button>
		</form>
		{#if renameError}
			<p role="alert" class="text-error mt-2 px-4 text-sm">{renameError}</p>
		{/if}
	</div>
</div>

<div class="mb-6">
	<QuickAdd action={actionHref(page.url, 'create')} error={createError} />
</div>

{#if cardError}
	<p role="alert" class="text-error mb-3 px-5 text-sm">{cardError}</p>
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
