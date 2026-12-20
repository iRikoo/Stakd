<script lang="ts">
	import { enhance } from '$app/forms';

	let { data, form } = $props();

	let input: HTMLInputElement | undefined = $state();
	const error = $derived(form?.action === 'create' ? String(form.message) : undefined);
</script>

<svelte:head>
	<title>Projects · Notes Tracker</title>
</svelte:head>

<h1 class="mb-6 text-[32px] leading-[1.1] font-bold tracking-[-0.03em]">Projects</h1>

<form
	method="POST"
	action="?/create"
	class="flex gap-2"
	{@attach (node) =>
		enhance(node, () => {
			return async ({ result, update }) => {
				await update({ reset: result.type === 'success' });
				input?.focus();
			};
		}).destroy}
>
	<input
		bind:this={input}
		class="input bg-base-200 h-12 min-w-0 flex-1 rounded-full border-0 px-5"
		name="name"
		type="text"
		placeholder="New project name"
		aria-label="New project name"
		aria-invalid={error ? 'true' : undefined}
		autocomplete="off"
		maxlength="100"
	/>
	<button class="btn btn-primary h-12 rounded-full px-6" type="submit">Create</button>
</form>
{#if error}
	<p role="alert" class="text-error mt-2 px-5 text-sm">{error}</p>
{/if}

{#if data.projects.length === 0}
	<p class="text-secondary mt-8 text-center">No projects yet.</p>
{:else}
	<ul class="mt-6 flex flex-col gap-2.5">
		{#each data.projects as p (p.id)}
			<li class="bg-base-200 flex items-center gap-3 rounded-2xl px-5 py-3.5">
				<a class="min-w-0 flex-1 truncate font-medium" href="/app/projects/{p.id}">{p.name}</a>
				<span class="text-secondary shrink-0 text-sm"
					>{p.ideaCount} {p.ideaCount === 1 ? 'idea' : 'ideas'}</span
				>
			</li>
		{/each}
	</ul>
{/if}
