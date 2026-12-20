<script lang="ts">
	import { page } from '$app/state';
	import IdeaRow from '#lib/components/app/IdeaRow.svelte';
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
			data.view.sort !== 'created'
	);

	function submitOnChange(e: Event) {
		(e.currentTarget as HTMLSelectElement).form?.requestSubmit();
	}
</script>

<svelte:head>
	<title>All ideas · Notes Tracker</title>
</svelte:head>

<h1 class="mb-6 text-[32px] leading-[1.1] font-bold tracking-[-0.03em]">All ideas</h1>

<form
	method="GET"
	class="mb-6 flex flex-wrap items-center gap-2"
	data-sveltekit-keepfocus
	data-sveltekit-noscroll
>
	<input
		class="bg-base-200 min-w-0 flex-1 basis-48 rounded-full px-4 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-current"
		type="search"
		name="q"
		value={data.view.q}
		placeholder="Search ideas…"
		aria-label="Search ideas"
	/>
	<select
		class="select select-sm bg-base-200 rounded-full border-0"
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
		class="select select-sm bg-base-200 rounded-full border-0"
		name="stage"
		aria-label="Stage"
		onchange={submitOnChange}
	>
		<option value="" selected={data.view.stage === ''}>All stages</option>
		{#each STAGES as s (s)}
			<option value={s} selected={data.view.stage === s}>{STAGE_LABELS[s]}</option>
		{/each}
	</select>
	<select
		class="select select-sm bg-base-200 rounded-full border-0"
		name="sort"
		aria-label="Sort"
		onchange={submitOnChange}
	>
		<option value="created" selected={data.view.sort === 'created'}>Newest</option>
		<option value="updated" selected={data.view.sort === 'updated'}>Recently updated</option>
	</select>
	<noscript><button class="btn btn-sm rounded-full" type="submit">Apply</button></noscript>
</form>

{#if stageError}
	<p role="alert" class="text-error mb-3 px-5 text-sm">{stageError}</p>
{/if}

{#if data.ideas.length === 0}
	{#if filtered}
		<p class="text-secondary mt-8 text-center">No ideas match these filters.</p>
		<p class="mt-2 text-center">
			<a class="text-secondary text-sm underline" href="/app/list">Clear filters</a>
		</p>
	{:else}
		<p class="text-secondary mt-8 text-center">No ideas yet. Add one on the board.</p>
	{/if}
{:else}
	<ul class="flex flex-col gap-2.5">
		{#each data.ideas as idea (idea.id)}
			<IdeaRow
				{idea}
				projectName={idea.projectId ? (names.get(idea.projectId) ?? null) : null}
				{stageAction}
			/>
		{/each}
	</ul>
{/if}
