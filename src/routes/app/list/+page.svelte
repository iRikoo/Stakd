<script lang="ts">
	import { page } from '$app/state';
	import EmptyState from '#lib/components/app/EmptyState.svelte';
	import IdeaRow from '#lib/components/app/IdeaRow.svelte';
	import PageHeader from '#lib/components/app/PageHeader.svelte';
	import { STAGES, STAGE_LABELS } from '#lib/stages.ts';
	import { actionHref } from '#lib/view-query.ts';

	let { data, form } = $props();

	const names = $derived(new Map(data.projects.map((p) => [p.id, p.name])));
	const stageError = $derived(form?.action === 'stage' ? String(form.message) : undefined);
	const stageAction = $derived(actionHref(page.url, 'stage'));
	const filtered = $derived(
		data.view.q !== '' ||
			data.view.project !== '' ||
			data.view.stage !== '' ||
			data.view.tag !== '' ||
			data.view.sort !== 'created'
	);

	function submitOnChange(e: Event) {
		(e.currentTarget as HTMLSelectElement).form?.requestSubmit();
	}
</script>

<svelte:head>
	<title>All ideas · StackNote</title>
</svelte:head>

<div class="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
	<PageHeader title="All ideas" class="" />

	<form
		method="GET"
		class="grid grid-cols-2 gap-2 md:flex md:items-center md:justify-end"
		data-sveltekit-keepfocus
		data-sveltekit-noscroll
	>
		<!-- The search lives in the navbar; keep its query when a filter changes. -->
		{#if data.view.q}<input type="hidden" name="q" value={data.view.q} />{/if}
		<select
			class="select select-sm bg-base-200 w-full rounded-full border-0 md:w-auto"
			name="project"
			aria-label="Project"
			onchange={submitOnChange}
		>
			<option value="" selected={data.view.project === ''}>All projects</option>
			<option value="inbox" selected={data.view.project === 'inbox'}>Inbox</option>
			{#each data.projects as p (p.id)}
				<option value={p.id} selected={data.view.project === p.id}>{p.name}</option>
			{/each}
		</select>
		<select
			class="select select-sm bg-base-200 w-full rounded-full border-0 md:w-auto"
			name="stage"
			aria-label="Stage"
			onchange={submitOnChange}
		>
			<option value="" selected={data.view.stage === ''}>All stages</option>
			{#each STAGES as s (s)}
				<option value={s} selected={data.view.stage === s}>{STAGE_LABELS[s]}</option>
			{/each}
		</select>
		{#if data.tags.length > 0}
			<select
				class="select select-sm bg-base-200 w-full rounded-full border-0 md:w-auto"
				name="tag"
				aria-label="Tag"
				onchange={submitOnChange}
			>
				<option value="" selected={data.view.tag === ''}>All tags</option>
				{#each data.tags as tag (tag)}
					<option value={tag} selected={data.view.tag === tag}>#{tag}</option>
				{/each}
			</select>
		{/if}
		<select
			class="select select-sm bg-base-200 w-full rounded-full border-0 md:w-auto"
			name="sort"
			aria-label="Sort"
			onchange={submitOnChange}
		>
			<option value="created" selected={data.view.sort === 'created'}>Newest</option>
			<option value="updated" selected={data.view.sort === 'updated'}>Recently updated</option>
			<option value="priority" selected={data.view.sort === 'priority'}>Priority</option>
		</select>
		<noscript>
			<button class="btn btn-sm col-span-2 rounded-full" type="submit">Apply</button>
		</noscript>
	</form>
</div>

{#if stageError}
	<p role="alert" class="text-error mb-3 px-5 text-sm">{stageError}</p>
{/if}

{#if data.ideas.length === 0}
	{#if filtered}
		<EmptyState message="No ideas match these filters." stage="exploring">
			<a
				class="text-secondary hover:text-base-content mt-1 text-sm underline transition-colors"
				href="/app/list"
			>
				Clear filters
			</a>
		</EmptyState>
	{:else}
		<EmptyState
			message="No ideas yet. Add one on the board."
			hint="Ideas you add there show up here too."
			stage="idea"
		/>
	{/if}
{:else}
	<ul class="flex flex-col gap-2.5">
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
