<script lang="ts">
	import { onMount } from 'svelte';
	import { shortDate } from '#lib/age.ts';
	import type { HistoryEntry } from '#lib/history.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import { STAGE_LABELS } from '#lib/stages.ts';

	let { entries }: { entries: HistoryEntry[] } = $props();

	const current = $derived(entries.length - 1);

	// UTC until mounted, so the server and browser agree; then the viewer's own time zone.
	let timeZone = $state<string | undefined>('UTC');
	onMount(() => {
		timeZone = undefined;
	});
</script>

<section aria-labelledby="history-heading">
	<h2 id="history-heading" class="text-secondary mb-2 text-sm">History</h2>
	<ol class="bg-base-200 rounded-2xl px-5 py-4">
		{#each entries as entry, i (i)}
			<li
				class="relative flex gap-3 {i === current ? '' : 'pb-4'}"
				aria-current={i === current ? 'step' : undefined}
			>
				{#if i !== current}
					<span
						class="bg-base-content/10 absolute top-4 bottom-[-0.25rem] left-[0.28125rem] w-px"
						aria-hidden="true"
					></span>
				{/if}
				<span
					class="mt-[0.3125rem] size-2.5 shrink-0 rounded-full"
					style:background-color={stageColor[entry.stage]}
					aria-hidden="true"
				></span>
				<div class="min-w-0 text-sm leading-5">
					<p class={i === current ? 'font-medium' : ''}>{STAGE_LABELS[entry.stage]}</p>
					<p class="text-secondary text-xs leading-5 tabular-nums">
						{#if entry.at}
							<time datetime={entry.at.toISOString()}>{shortDate(entry.at, timeZone)}</time>
							{#if entry.stayed}· {entry.stayed}{i === current ? ' so far' : ''}{/if}
						{:else}
							Date not recorded
						{/if}
					</p>
				</div>
			</li>
		{/each}
	</ol>
</section>
