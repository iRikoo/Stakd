<script lang="ts">
	import { FIRST_STEPS } from '#lib/guide.ts';
	import GuideScene from './GuideScene.svelte';

	let step = $state(0);
	let progress = $state<number | null>(null);
	let autoplay = $state(true);
	let paused = $state(false);

	function choose(i: number) {
		step = i;
		autoplay = false;
	}
</script>

<div
	class="grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center"
	onmouseenter={() => (paused = true)}
	onmouseleave={() => (paused = false)}
	onfocusin={() => (paused = true)}
	onfocusout={() => (paused = false)}
	role="group"
	aria-label="How StackNote works"
>
	<div class="flex flex-col gap-1">
		{#each FIRST_STEPS.map( (s, i) => ({ ...s, i, active: i === step }) ) as { id, title, text, i, active } (id)}
			<button
				type="button"
				class="rounded-2xl px-4 py-3 text-left transition-colors {active
					? 'bg-base-100'
					: 'hover:bg-base-100/60'}"
				aria-current={active ? 'step' : undefined}
				onclick={() => choose(i)}
			>
				<span class="flex items-center gap-3">
					<span
						aria-hidden="true"
						class="grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors {active
							? 'bg-primary text-primary-content'
							: 'bg-base-content/10 text-secondary'}"
					>
						{i + 1}
					</span>
					<span class="text-sm font-medium {active ? '' : 'text-secondary'}">{title}</span>
				</span>
				<span
					class="grid transition-[grid-template-rows,opacity] duration-300 {active
						? 'grid-rows-[1fr] opacity-100'
						: 'grid-rows-[0fr] opacity-0'}"
				>
					<span class="overflow-hidden">
						<span class="text-secondary block pt-1.5 pl-9 text-sm leading-snug">{text}</span>
						{#if progress !== null && autoplay}
							<span
								class="bg-base-content/10 mt-3 ml-9 block h-0.5 overflow-hidden rounded-full"
								aria-hidden="true"
							>
								<span
									class="bg-primary block h-full rounded-full transition-[width] ease-linear"
									style:width="{active ? progress * 100 : 0}%"
									style:transition-duration="{progress === 0 ? 0 : 110}ms"
								></span>
							</span>
						{/if}
					</span>
				</span>
			</button>
		{/each}
	</div>

	{#key step}
		<GuideScene
			scene={FIRST_STEPS[step].id}
			onprogress={(part) => (progress = part)}
			onend={() => {
				// Hovering or focusing the tour holds the current step; its scene keeps looping.
				if (autoplay && !paused) step = (step + 1) % FIRST_STEPS.length;
			}}
		/>
	{/key}
</div>
