<script lang="ts">
	import QuickAdd from '#lib/components/app/QuickAdd.svelte';
	import IdeaRow from '#lib/components/app/IdeaRow.svelte';

	let { data, form } = $props();

	const names = $derived(new Map(data.projects.map((p) => [p.id, p.name])));
	const createError = $derived(form?.action === 'create' ? String(form.message) : undefined);
	const stageError = $derived(form?.action === 'stage' ? String(form.message) : undefined);
</script>

<svelte:head>
	<title>Your ideas · Notes Tracker</title>
</svelte:head>

<h1 class="mb-6 text-[32px] leading-[1.1] font-bold tracking-[-0.03em]">Your ideas</h1>

<QuickAdd action="?/create" error={createError} />

{#if stageError}
	<p role="alert" class="text-error mt-3 px-5 text-sm">{stageError}</p>
{/if}

{#if data.ideas.length === 0}
	<p class="text-secondary mt-8 text-center">No ideas yet. Add your first one above.</p>
{:else}
	<ul class="mt-6 flex flex-col gap-2.5">
		{#each data.ideas as idea (idea.id)}
			<IdeaRow
				{idea}
				projectName={idea.projectId ? (names.get(idea.projectId) ?? null) : null}
				stageAction="?/stage"
			/>
		{/each}
	</ul>
{/if}
