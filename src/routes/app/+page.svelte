<script lang="ts">
	import { page } from '$app/state';
	import Board from '#lib/components/app/Board.svelte';
	import QuickAdd from '#lib/components/app/QuickAdd.svelte';
	import SearchBox from '#lib/components/app/SearchBox.svelte';
	import { actionHref } from '#lib/view-query.ts';

	let { data, form } = $props();

	const names = $derived(new Map(data.projects.map((p) => [p.id, p.name])));
	const createError = $derived(form?.action === 'create' ? String(form.message) : undefined);
	const stageError = $derived(form?.action === 'stage' ? String(form.message) : undefined);
</script>

<svelte:head>
	<title>Board · Notes Tracker</title>
</svelte:head>

<h1 class="mb-6 text-[32px] leading-[1.1] font-bold tracking-[-0.03em]">Board</h1>

<div class="mb-6 flex flex-col gap-3">
	<QuickAdd action={actionHref(page.url, 'create')} error={createError} />
	<SearchBox q={data.q} />
</div>

{#if stageError}
	<p role="alert" class="text-error mb-3 px-5 text-sm">{stageError}</p>
{/if}

<Board ideas={data.ideas} projectNames={names} />
