<script lang="ts">
	import { enhance } from '$app/forms';
	import { stageColor } from '#lib/stage-colors.ts';
	import IdeaTags from './IdeaTags.svelte';
	import VisitLink from './VisitLink.svelte';
	import StageSelect from './StageSelect.svelte';
	import type { Idea } from '#lib/types.ts';

	let {
		idea,
		projectName,
		stageAction,
		index = 0
	}: { idea: Idea; projectName: string | null; stageAction: string; index?: number } = $props();

	let saving = $state(false);
</script>

<li
	style:--i={Math.min(index, 12)}
	class="rise bg-base-200 hover:bg-base-300/60 motion-safe:hover:-translate-y-0.5 transition-[translate,background-color] duration-200 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-5 py-3.5"
>
	<span
		class="size-2.5 shrink-0 rounded-full transition-colors duration-300"
		style:background-color={stageColor[idea.stage]}
		aria-hidden="true"
	></span>
	<div class="min-w-0 flex-1 basis-40">
		<a class="block truncate font-medium" href="/app/ideas/{idea.id}">{idea.title}</a>
		<div class="flex flex-wrap items-baseline gap-x-3">
			<span class="text-secondary text-sm">{projectName ?? 'Inbox'}</span>
			<IdeaTags tags={idea.tags} />
		</div>
	</div>
	{#if idea.link}<VisitLink title={idea.title} link={idea.link} />{/if}
	<form
		method="POST"
		action={stageAction}
		class="flex items-center gap-2 pl-5.5 sm:pl-0"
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
		<StageSelect value={idea.stage} disabled={saving} />
	</form>
</li>
