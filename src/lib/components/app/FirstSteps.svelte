<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import { FIRST_STEPS, GUIDE_COOKIE, type FirstStep } from '#lib/guide.ts';
	import GuideScene from './GuideScene.svelte';

	// The "Get started" checklist. `done` comes from what is saved, so steps tick themselves.
	let { done }: { done: FirstStep[] } = $props();

	let hidden = $state(false);
	const finished = $derived(done.length === FIRST_STEPS.length);
	const current = $derived(FIRST_STEPS.find((s) => !done.includes(s.id))?.id ?? null);
	// The first step left is open. Another one can be opened until the next step is done.
	let opened = $derived<FirstStep | null>(current);

	function remember() {
		document.cookie = `${GUIDE_COOKIE}=seen; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
	}

	// "You're set" shows once: the board leaves it out the next time it loads.
	$effect(() => {
		if (finished) remember();
	});

	// With JavaScript the cookie is set here and the card just goes away; without it the form
	// posts to the guide page, which sets the cookie and sends the user back to the board.
	function hide(e: SubmitEvent) {
		e.preventDefault();
		hidden = true;
		remember();
	}

	function toggled(e: Event, id: FirstStep) {
		if ((e.currentTarget as HTMLDetailsElement).open) opened = id;
		else if (opened === id) opened = null;
	}
</script>

{#if !hidden}
	<aside
		class="rise bg-base-200 mb-6 rounded-[1.75rem] p-5 sm:p-6"
		aria-labelledby="first-steps-title"
		data-testid="first-steps"
	>
		<div class="flex items-baseline justify-between gap-4">
			<h2 id="first-steps-title" class="text-xl font-semibold tracking-tight">
				{finished ? "You're set" : 'Get started'}
			</h2>
			<p class="text-secondary shrink-0 text-sm tabular-nums" role="status">
				{done.length} of {FIRST_STEPS.length} done
			</p>
		</div>
		<p class="text-secondary mt-1 text-sm">
			{finished
				? 'That’s all you need. The ? in the top bar has the rest whenever you want it.'
				: 'Try these on your own board. Each one ticks itself when you do it.'}
		</p>

		{#if !finished}
			<div class="mt-4 grid gap-4 md:grid-cols-2 md:items-center md:gap-6">
				<ol class="flex flex-col gap-1">
					{#each FIRST_STEPS as { id, title, text }, i (id)}
						<li>
							{#if done.includes(id)}
								<p class="text-secondary flex items-center gap-3 px-4 py-2 text-sm">
									<span
										class="pop bg-primary text-primary-content grid size-6 shrink-0 place-items-center rounded-full"
									>
										<Icon name="check" class="size-3.5" stroke={3} />
									</span>
									{title}
									<span class="sr-only">(done)</span>
								</p>
							{:else}
								<details
									class="open:bg-base-100 rounded-2xl px-4 transition-colors"
									name="first-steps"
									open={opened === id}
									ontoggle={(e) => toggled(e, id)}
								>
									<summary
										class="flex cursor-pointer list-none items-center gap-3 rounded-lg py-2 text-sm font-medium [&::-webkit-details-marker]:hidden"
									>
										<span
											class="border-secondary text-secondary grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] text-xs font-semibold tabular-nums"
											aria-hidden="true"
										>
											{i + 1}
										</span>
										{title}
									</summary>
									<div class="text-secondary pb-3 pl-9 text-sm leading-snug">
										<p>{text}</p>
										{#if id === 'project'}
											<a class="text-primary mt-1 inline-block" href="/app/projects">
												Go to Projects
											</a>
										{/if}
									</div>
								</details>
							{/if}
						</li>
					{/each}
				</ol>
				{#if opened}
					<!-- On a phone it would push the board, where the steps happen, too far down. -->
					<div class="hidden md:block">
						{#key opened}<GuideScene scene={opened} />{/key}
					</div>
				{/if}
			</div>
		{/if}

		<form
			method="POST"
			action="/app/guide?/dismiss"
			class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"
			onsubmit={hide}
		>
			<button class="btn btn-sm bg-base-100 rounded-full border-0 px-4" type="submit">
				{finished ? 'Close' : 'Hide this'}
			</button>
			<a class="text-primary text-sm font-medium" href="/app/guide">Read the full guide</a>
		</form>
	</aside>
{/if}
