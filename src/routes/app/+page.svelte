<script lang="ts">
	import { page } from '$app/state';
	import Board from '#lib/components/app/Board.svelte';
	import EmptyState from '#lib/components/app/EmptyState.svelte';
	import FirstSteps from '#lib/components/app/FirstSteps.svelte';
	import NextSteps from '#lib/components/app/NextSteps.svelte';
	import QuickAdd from '#lib/components/app/QuickAdd.svelte';
	import PickUpAgain from '#lib/components/app/PickUpAgain.svelte';
	import PageHeader from '#lib/components/app/PageHeader.svelte';
	import SurpriseMe from '#lib/components/app/SurpriseMe.svelte';
	import { boardSummary } from '#lib/board-summary.ts';
	import { actionHref } from '#lib/view-query.ts';

	let { data, form } = $props();

	const names = $derived(new Map(data.projects.map((p) => [p.id, p.name])));
	const unstarted = $derived(data.ideas.filter((i) => i.stage === 'idea'));
	const createError = $derived(form?.action === 'create' ? String(form.message) : undefined);
	const cardError = $derived(
		form?.action === 'stage' || form?.action === 'step' ? String(form.message) : undefined
	);
</script>

<svelte:head>
	<title>Board · StackNote</title>
</svelte:head>

<div class="mb-6 flex items-end justify-between gap-4">
	<PageHeader
		title="Board"
		subtitle={boardSummary(data.ideas)}
		testId="board-summary"
		inline
		class=""
	/>
	{#if unstarted.length > 0 && !data.q}
		<SurpriseMe ideas={unstarted} stageAction={actionHref(page.url, 'stage')} />
	{/if}
</div>

<div class="mb-6">
	<QuickAdd action={actionHref(page.url, 'create')} error={createError} />
</div>

{#if cardError}
	<p role="alert" class="text-error mb-3 px-5 text-sm">{cardError}</p>
{/if}

{#if data.firstSteps}
	<FirstSteps done={data.firstSteps} />
{:else if data.ideas.length === 0 && !data.q}
	<EmptyState message="Your board is empty." hint="Type above and press Enter." stage="idea" />
{/if}

<Board ideas={data.ideas} projectNames={names} />

<!-- A search is about finding one idea, so both lists stay out of the way. -->
{#if data.ideas.length > 0 && !data.q}
	<div class="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-6">
		<NextSteps items={data.upNext} tickAction={actionHref(page.url, 'tickStep')} />
		<PickUpAgain items={data.quiet} stageAction={actionHref(page.url, 'stage')} />
	</div>
{/if}
