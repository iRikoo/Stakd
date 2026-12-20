<script lang="ts">
	import { page } from '$app/state';
	import IdeaRow from '#lib/components/app/IdeaRow.svelte';
	import QuickAdd from '#lib/components/app/QuickAdd.svelte';
	import SearchBox from '#lib/components/app/SearchBox.svelte';
	import { actionHref } from '#lib/view-query.ts';

	let { data, form } = $props();

	const names = $derived(new Map(data.projects.map((p) => [p.id, p.name])));
	const createError = $derived(form?.action === 'create' ? String(form.message) : undefined);
	const stageError = $derived(form?.action === 'stage' ? String(form.message) : undefined);
	const stageAction = $derived(actionHref(page.url, 'stage'));
</script>

<svelte:head>
	<title>Inbox · Notes Tracker</title>
</svelte:head>

<h1 class="text-[32px] leading-[1.1] font-bold tracking-[-0.03em]">Inbox</h1>
<p class="text-secondary mt-1 mb-6">Ideas not in a project yet.</p>

<div class="flex flex-col gap-3">
	<QuickAdd action={actionHref(page.url, 'create')} error={createError} />
	<SearchBox q={data.q} />
</div>

{#if stageError}
	<p role="alert" class="text-error mt-3 px-5 text-sm">{stageError}</p>
{/if}

{#if data.ideas.length === 0}
	<p class="text-secondary mt-8 text-center">
		{data.q ? `No ideas match "${data.q}".` : 'Inbox is empty.'}
	</p>
{:else}
	<ul class="mt-6 flex flex-col gap-2.5">
		{#each data.ideas as idea (idea.id)}
			<IdeaRow
				{idea}
				projectName={idea.projectId ? (names.get(idea.projectId) ?? null) : null}
				{stageAction}
			/>
		{/each}
	</ul>
{/if}
