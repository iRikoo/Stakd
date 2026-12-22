<script lang="ts">
	import { page } from '$app/state';
	import IdeaRow from '#lib/components/app/IdeaRow.svelte';
	import EmptyState from '#lib/components/app/EmptyState.svelte';
	import QuickAdd from '#lib/components/app/QuickAdd.svelte';
	import PageHeader from '#lib/components/app/PageHeader.svelte';
	import { actionHref } from '#lib/view-query.ts';

	let { data, form } = $props();

	const names = $derived(new Map(data.projects.map((p) => [p.id, p.name])));
	const createError = $derived(form?.action === 'create' ? String(form.message) : undefined);
	const stageError = $derived(form?.action === 'stage' ? String(form.message) : undefined);
	const stageAction = $derived(actionHref(page.url, 'stage'));
</script>

<svelte:head>
	<title>Inbox · StackNote</title>
</svelte:head>

<PageHeader title="Inbox" subtitle="Ideas not in a project yet." />

<QuickAdd action={actionHref(page.url, 'create')} error={createError} />

{#if stageError}
	<p role="alert" class="text-error mt-3 px-5 text-sm">{stageError}</p>
{/if}

{#if data.ideas.length === 0}
	<EmptyState
		message={data.q ? `No ideas match "${data.q}".` : 'Inbox is empty.'}
		hint={data.q ? undefined : 'Type above and press Enter.'}
		stage="exploring"
	/>
{:else}
	<ul class="mt-6 flex flex-col gap-2.5">
		{#each data.ideas as idea, i (idea.id)}
			<IdeaRow
				{idea}
				projectName={idea.projectId ? (names.get(idea.projectId) ?? null) : null}
				{stageAction}
				index={i}
			/>
		{/each}
	</ul>
{/if}
