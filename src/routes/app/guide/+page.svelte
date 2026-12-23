<script lang="ts">
	import { enhance } from '$app/forms';
	import GuideTour from '#lib/components/app/GuideTour.svelte';
	import PageHeader from '#lib/components/app/PageHeader.svelte';
	import { inview } from '#lib/inview.ts';
	import { STAGES, STAGE_LABELS, type Stage } from '#lib/stages.ts';
	import { stageColor } from '#lib/stage-colors.ts';

	let { data } = $props();

	const stageText: Record<Stage, string> = {
		idea: 'Just captured. Every new idea starts here.',
		exploring: 'You are looking into it: research, sketches, asking around.',
		planned: 'Worth doing. You know roughly what it takes.',
		building: 'Work has started.',
		shipped: 'Done and out in the world.',
		parked: 'On hold. Not dead, just not now.'
	};

	type Entry = { title: string; text: string; href?: string };
	const groups: { id: string; title: string; stages?: boolean; entries: Entry[] }[] = [
		{
			id: 'capture',
			title: 'Capture',
			entries: [
				{
					title: 'Add an idea',
					text: 'Type in the “Add an idea…” bar and press Enter. A title is enough; details can wait.'
				},
				{
					title: 'Add details',
					text: 'Click an idea’s title to rename it, write a note, or add tags and a link to its repo, design or live site.'
				},
				{
					title: 'Inbox',
					href: '/app/inbox',
					text: 'Every idea is on the board. The ones without a project are also listed in the Inbox, so you can sort them out later.'
				},
				{
					title: 'Projects',
					href: '/app/projects',
					text: 'Group related ideas. Open a project to add ideas straight into it, or open an idea and pick its project.'
				}
			]
		},
		{
			id: 'move-forward',
			title: 'Move forward',
			stages: true,
			entries: [
				{
					title: 'Change the stage',
					text: 'Pick a new stage from the small menu on a card. With a mouse, you can also drag the card to another column.'
				},
				{
					title: 'Break it into steps',
					text: 'Add a next step on a card in Exploring, Planned or Building, or open the idea to write a whole list. Tick one off and the next comes up.'
				},
				{
					title: 'Shipped',
					href: '/app/shipped',
					text: 'Everything you’ve finished, with the date and how long it took.'
				},
				{
					title: 'Park or delete',
					text: 'Park an idea if you might come back to it. To delete one for good, open it and choose “Delete idea”.'
				}
			]
		},
		{
			id: 'whats-next',
			title: 'Decide what’s next',
			entries: [
				{
					title: 'Put what matters first',
					text: 'The top card in a column matters most. Drag cards up or down, or use the ⋯ menu on a card.'
				},
				{
					title: 'Next steps',
					href: '/app#next-steps',
					text: 'Under the board: the next step of every idea you’re building, in one list. Tick them off right there.'
				},
				{
					title: 'Pick up again',
					href: '/app#pick-up-again',
					text: 'Also under the board: ideas you’re exploring, planning or building that haven’t changed for a week. Carry on or park them.'
				},
				{
					title: 'Notifications',
					text: 'The bell tells you when an idea has gone quiet, needs a next step or is ready to ship.'
				},
				{
					title: 'Surprise me',
					text: 'Can’t choose? This button on the board picks a random idea you haven’t started.'
				}
			]
		},
		{
			id: 'find-things',
			title: 'Find things',
			entries: [
				{
					title: 'Search',
					text: 'The box in the top bar finds ideas by title, note, step or tag on the page you’re on.'
				},
				{
					title: 'List',
					href: '/app/list',
					text: 'All your ideas in one list. Filter by project, stage or tag, and sort by newest, recently updated or priority.'
				},
				{
					title: 'An idea’s history',
					text: 'Open an idea to see when it moved between stages and how long it stayed in each.'
				},
				{
					title: 'Your data',
					href: '/app/profile',
					text: 'Download everything you’ve saved as a text file from your profile.'
				}
			]
		}
	];
</script>

<svelte:head>
	<title>Guide · StackNote</title>
</svelte:head>

<PageHeader
	title="How StackNote works"
	subtitle="Four steps to get going, then answers by topic."
/>

<div class="flex flex-col gap-10">
	<div class="tour bg-base-200 rounded-[28px] p-4 sm:p-5">
		<GuideTour />
		{#if data.canReopen}
			<form
				method="POST"
				action="?/show"
				class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 px-1"
				{@attach (node) => enhance(node).destroy}
			>
				<button class="btn btn-primary btn-sm rounded-full px-5" type="submit">
					Try it on my board
				</button>
				<span class="text-secondary text-sm">Brings back the “Get started” checklist.</span>
			</form>
		{/if}
	</div>

	<nav aria-label="On this page" class="flex flex-wrap gap-2">
		{#each groups as { id, title } (id)}
			<a class="btn btn-sm bg-base-200 rounded-full border-0 px-4 font-medium" href="#{id}">
				{title}
			</a>
		{/each}
	</nav>

	{#each groups as { id, title, stages, entries } (id)}
		<section {id} aria-labelledby="{id}-title" class="reveal scroll-mt-24" {@attach inview}>
			<h2 id="{id}-title" class="mb-4 text-xl font-semibold tracking-tight">{title}</h2>
			{#if stages}
				<ul class="bg-base-200 divide-base-content/10 mb-6 divide-y rounded-2xl">
					{#each STAGES as s, i (s)}
						<li class="stage-row flex items-baseline gap-3 px-5 py-3" style:--i={i}>
							<span
								class="size-2.5 shrink-0 translate-y-[-1px] rounded-full"
								style:background-color={stageColor[s]}
								aria-hidden="true"
							></span>
							<span class="w-20 shrink-0 font-medium">{STAGE_LABELS[s]}</span>
							<span class="text-secondary text-sm">{stageText[s]}</span>
						</li>
					{/each}
				</ul>
			{/if}
			<dl class="grid gap-x-10 gap-y-5 md:grid-cols-2">
				{#each entries as entry (entry.title)}
					<div>
						<dt class="font-medium">
							{#if entry.href}
								<a class="text-primary rounded hover:underline" href={entry.href}>{entry.title}</a>
							{:else}
								{entry.title}
							{/if}
						</dt>
						<dd class="text-secondary mt-0.5 text-sm leading-relaxed">{entry.text}</dd>
					</div>
				{/each}
			</dl>
		</section>
	{/each}

	<a class="btn btn-primary self-start rounded-full px-6" href="/app">Go to your board</a>
</div>

<style>
	@media (prefers-reduced-motion: no-preference) {
		.tour {
			animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		}
		/* Sections rise in as they scroll into view; the stage rows follow one by one. */
		.reveal:global([data-pending]) {
			opacity: 0;
			transform: translateY(16px);
		}
		.reveal:global([data-inview]) {
			animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		}
		.reveal:global([data-pending]) .stage-row {
			opacity: 0;
		}
		.reveal:global([data-inview]) .stage-row {
			animation: slide 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards;
			animation-delay: calc(0.2s + var(--i) * 70ms);
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
	@keyframes slide {
		from {
			opacity: 0;
			transform: translateX(-10px);
		}
	}
</style>
