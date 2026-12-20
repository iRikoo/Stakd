<script lang="ts">
	import { enhance } from '$app/forms';
	import { stageColor } from '#lib/components/home/sample-ideas.ts';
	import StageSelect from './StageSelect.svelte';
	import type { Idea } from '#lib/types.ts';

	let {
		idea,
		projectName,
		stageAction
	}: { idea: Idea; projectName: string | null; stageAction: string } = $props();

	let saving = $state(false);
</script>

<li class="bg-base-200 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-5 py-3.5">
	<span
		class="size-2.5 shrink-0 rounded-full"
		style:background-color={stageColor[idea.stage]}
		aria-hidden="true"
	></span>
	<div class="min-w-0 flex-1 basis-40">
		<a class="block truncate font-medium" href="/app/ideas/{idea.id}">{idea.title}</a>
		<span class="text-secondary text-sm">{projectName ?? 'Inbox'}</span>
	</div>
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
		<StageSelect value={idea.stage} disabled={saving} />
	</form>
</li>
