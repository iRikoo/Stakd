<script lang="ts">
	import { enhance } from '$app/forms';
	import { stageColor } from '#lib/stage-colors.ts';
	import StageSelect from './StageSelect.svelte';
	import type { Idea } from '#lib/types.ts';

	let {
		idea,
		projectName,
		stageAction
	}: { idea: Idea; projectName: string | null | undefined; stageAction: string } = $props();

	let saving = $state(false);
</script>

<div
	class="bg-base-200 flex flex-col gap-2 rounded-xl border-l-[3px] px-3.5 py-3 shadow-sm transition-shadow transition-transform motion-safe:hover:-translate-y-px hover:shadow-md"
	style:border-left-color={stageColor[idea.stage]}
>
	<div class="min-w-0">
		<a class="block text-[15px] leading-snug font-medium wrap-anywhere" href="/app/ideas/{idea.id}"
			>{idea.title}</a
		>
		{#if projectName !== undefined}
			<span class="text-secondary text-xs">{projectName ?? 'Inbox'}</span>
		{/if}
	</div>
	<form
		method="POST"
		action={stageAction}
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
		<StageSelect value={idea.stage} disabled={saving} compact />
	</form>
</div>
