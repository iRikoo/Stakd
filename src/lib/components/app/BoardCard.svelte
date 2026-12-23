<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { ageLabel } from '#lib/age.ts';
	import IdeaTags from './IdeaTags.svelte';
	import VisitLink from './VisitLink.svelte';
	import MoveMenu from './MoveMenu.svelte';
	import NextStep from './NextStep.svelte';
	import StageSelect from './StageSelect.svelte';
	import StageTrack from '#lib/components/StageTrack.svelte';
	import type { Idea } from '#lib/types.ts';

	let {
		idea,
		column,
		projectName,
		stageAction,
		pulse = false
	}: {
		idea: Idea;
		/** Every card in the same column, from the top. */
		column: readonly Idea[];
		projectName: string | null | undefined;
		stageAction: string;
		pulse?: boolean;
	} = $props();

	let saving = $state(false);
	// The age is shown only after mount, so server and browser clocks can't disagree during hydration.
	let now = $state<Date | null>(null);
	onMount(() => {
		now = new Date();
	});
	const meta = $derived(
		[
			projectName === undefined ? null : (projectName ?? 'Inbox'),
			now ? ageLabel(idea.createdAt, now) : null
		]
			.filter(Boolean)
			.join(' · ')
	);
</script>

<div
	class="bg-(--card-surface) border-base-content/10 hover:border-base-content/20 flex flex-col gap-2 rounded-xl border px-3 py-2.5 transition-[translate,border-color,box-shadow] duration-200 motion-safe:hover:-translate-y-0.5 hover:[box-shadow:var(--card-hover-shadow)] {pulse
		? 'ship-pulse'
		: ''}"
>
	<a
		class="block text-sm leading-snug font-medium wrap-anywhere"
		href="/app/ideas/{idea.id}"
		draggable="false"
	>
		{idea.title}
	</a>
	<div class="flex items-center gap-2">
		<span class="text-secondary min-w-0 flex-1 truncate text-xs tabular-nums" title={meta}>
			{meta}
		</span>
		{#if idea.link}<VisitLink title={idea.title} link={idea.link} />{/if}
		{#if column.length > 1}<MoveMenu {idea} {column} />{/if}
	</div>
	<NextStep {idea} />
	<IdeaTags tags={idea.tags} />
	<form
		method="POST"
		action={stageAction}
		class="flex items-center gap-2"
		{@attach (node) =>
			enhance(node, () => {
				saving = true;
				return async ({ update }) => {
					await update({ reset: false });
					saving = false;
				};
			}).destroy}
	>
		<input type="hidden" name="id" value={idea.id} />
		<div class="min-w-0 flex-1"><StageTrack stage={idea.stage} animate /></div>
		<StageSelect value={idea.stage} disabled={saving} compact />
	</form>
</div>
