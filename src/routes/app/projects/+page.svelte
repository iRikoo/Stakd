<script lang="ts">
	import { enhance } from '$app/forms';
	import EmptyState from '#lib/components/app/EmptyState.svelte';
	import { stageColor } from '#lib/stage-colors.ts';
	import { STAGES, STAGE_LABELS } from '#lib/stages.ts';

	let { data, form } = $props();

	let input: HTMLInputElement | undefined = $state();
	const error = $derived(form?.action === 'create' ? String(form.message) : undefined);

	// The bar divides by its own total, so it can never pass 100% or divide by zero.
	const total = (stages: Partial<Record<(typeof STAGES)[number], number>>) =>
		STAGES.reduce((n, s) => n + (stages[s] ?? 0), 0);

	// "2 Idea · 1 Building", in stage order.
	function stageText(stages: Partial<Record<(typeof STAGES)[number], number>>): string {
		const parts = STAGES.filter((s) => stages[s]).map((s) => `${stages[s]} ${STAGE_LABELS[s]}`);
		return parts.length ? parts.join(' · ') : 'No ideas yet';
	}
</script>

<svelte:head>
	<title>Projects · StackNote</title>
</svelte:head>

<h1 class="mb-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">Projects</h1>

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
		class="input bg-base-200 focus-visible:ring-primary h-12 min-w-0 flex-1 rounded-full border-0 px-5 transition-shadow focus-visible:ring-2 focus-visible:outline-none"
		name="name"
		type="text"
		placeholder="New project name"
		aria-label="New project name"
		aria-invalid={error ? 'true' : undefined}
		autocomplete="off"
		maxlength="100"
	/>
	<button class="group btn btn-primary h-12 gap-1.5 rounded-full pr-6 pl-4" type="submit">
		<svg
			viewBox="0 0 24 24"
			class="size-4 transition-transform duration-300 group-hover:rotate-90"
			fill="none"
			stroke="currentColor"
			stroke-width="2.5"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<path d="M12 5v14M5 12h14" />
		</svg>
		Create
	</button>
</form>
{#if error}
	<p role="alert" class="text-error mt-2 px-5 text-sm">{error}</p>
{/if}

{#if data.projects.length === 0}
	<EmptyState message="No projects yet." hint="Name one above and press Enter." stage="planned" />
{:else}
	<ul class="mt-6 grid gap-3 md:grid-cols-2">
		{#each data.projects as p, i (p.id)}
			<li
				style:--i={Math.min(i, 12)}
				class="rise bg-base-200 flex min-w-0 flex-col gap-3 rounded-2xl px-5 py-4 transition-[translate,box-shadow] duration-200 hover:shadow-md motion-safe:hover:-translate-y-0.5"
			>
				<div class="flex items-center gap-3">
					<a class="min-w-0 flex-1 truncate font-medium" href="/app/projects/{p.id}">{p.name}</a>
					<span class="text-secondary shrink-0 text-sm">
						{p.ideaCount}
						{p.ideaCount === 1 ? 'idea' : 'ideas'}
					</span>
				</div>
				<div
					class="bg-base-300 flex h-1.5 overflow-hidden rounded-full"
					role="img"
					aria-label={stageText(p.stages)}
					title={stageText(p.stages)}
					data-testid="stage-bar"
				>
					{#each STAGES.filter((s) => p.stages[s]) as s, si (s)}
						<span
							class="seg"
							style:--s={si}
							style:--rise-base="{200 + Math.min(i, 12) * 45}ms"
							style:width="{((p.stages[s] ?? 0) / total(p.stages)) * 100}%"
							style:background-color={stageColor[s]}
						></span>
					{/each}
				</div>
				<p class="text-secondary -mt-1 text-xs" aria-hidden="true">{stageText(p.stages)}</p>
			</li>
		{/each}
	</ul>
{/if}
