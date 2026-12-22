<script lang="ts">
	import GuideTour from '#lib/components/app/GuideTour.svelte';
	import PageHeader from '#lib/components/app/PageHeader.svelte';
	import { inview } from '#lib/inview.ts';
	import { STAGES, STAGE_LABELS, type Stage } from '#lib/stages.ts';
	import { stageColor } from '#lib/stage-colors.ts';

	const stageText: Record<Stage, string> = {
		idea: 'Just captured. Every new idea starts here.',
		exploring: 'You are looking into it: research, sketches, asking around.',
		planned: 'Worth doing. You know roughly what it takes.',
		building: 'Work has started.',
		shipped: 'Done and out in the world.',
		parked: 'On hold. Not dead, just not now.'
	};
</script>

<svelte:head>
	<title>Guide · StackNote</title>
</svelte:head>

<PageHeader title="How StackNote works" subtitle="Everything you need, in about two minutes." />

<div class="flex flex-col gap-10">
	<div class="tour bg-base-200 rounded-[28px] p-4 sm:p-5">
		<GuideTour />
	</div>

	<section aria-labelledby="g-stages" class="reveal" {@attach inview}>
		<h2 id="g-stages" class="mb-3 text-xl font-semibold tracking-tight">The six stages</h2>
		<p class="text-secondary mb-4">
			Each idea sits in one stage. The board shows one column per stage, and the bar on each card
			fills up as the idea moves along.
		</p>
		<ul class="bg-base-200 divide-base-content/10 divide-y rounded-2xl">
			{#each STAGES as s (s)}
				<li class="stage-row flex items-baseline gap-3 px-5 py-3" style:--i={STAGES.indexOf(s)}>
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
	</section>

	<section aria-labelledby="g-basics" class="reveal" {@attach inview}>
		<h2 id="g-basics" class="mb-3 text-xl font-semibold tracking-tight">Day to day</h2>
		<dl class="flex flex-col gap-4">
			<div>
				<dt class="font-medium">Add an idea</dt>
				<dd class="text-secondary">
					Type in the “Add an idea…” bar on the Board, Inbox or a project and press Enter. Just a
					title is enough; add details later.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Change its stage</dt>
				<dd class="text-secondary">
					Every card and row has a small stage menu (it shows the current stage, like “Idea”). Pick
					a new stage and the card moves to that column. With a mouse, you can also drag a card
					across the board.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Break it into steps</dt>
				<dd class="text-secondary">
					Add a next step right on the card, or open the idea to write a whole list. The card shows
					the first one you haven't done; tick it off and the following one comes up.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Add a link and tags</dt>
				<dd class="text-secondary">
					Open an idea to add a link to its repo, design or live site, and tags like “web” or
					“game”. Click a tag to see every idea that has it.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Next steps</dt>
				<dd class="text-secondary">
					Under the board you'll find the next step of every idea you're building, in one list. Tick
					them off right there.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Pick up again</dt>
				<dd class="text-secondary">
					Ideas you're exploring, planning or building show up under the board after a week without
					changes. Carry on with them, or park them.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Notifications</dt>
				<dd class="text-secondary">
					The bell at the top tells you when an idea has gone quiet, needs a next step or is ready
					to ship. Open the idea from there, or dismiss the reminder.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Surprise me</dt>
				<dd class="text-secondary">
					Not sure what to work on? This button on the Board picks a random idea you haven't
					started.
				</dd>
			</div>
			<div>
				<dt class="font-medium">See its history</dt>
				<dd class="text-secondary">
					Open an idea to see when it moved between stages and how long it stayed in each.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Edit or delete</dt>
				<dd class="text-secondary">
					Click an idea's title to open it. There you can rename it, write a longer note, change its
					project or stage, or delete it.
				</dd>
			</div>
		</dl>
	</section>

	<section aria-labelledby="g-pages" class="reveal" {@attach inview}>
		<h2 id="g-pages" class="mb-3 text-xl font-semibold tracking-tight">Where things live</h2>
		<dl class="flex flex-col gap-4">
			<div>
				<dt class="font-medium"><a class="link-hover" href="/app">Board</a></dt>
				<dd class="text-secondary">All your ideas at a glance, one column per stage.</dd>
			</div>
			<div>
				<dt class="font-medium"><a class="link-hover" href="/app/list">List</a></dt>
				<dd class="text-secondary">
					The same ideas as a list. Filter by project, stage or tag, and sort by newest or recently
					updated.
				</dd>
			</div>
			<div>
				<dt class="font-medium"><a class="link-hover" href="/app/inbox">Inbox</a></dt>
				<dd class="text-secondary">
					Ideas that don't belong to a project yet. A good place to sort things out once in a while.
				</dd>
			</div>
			<div>
				<dt class="font-medium"><a class="link-hover" href="/app/projects">Projects</a></dt>
				<dd class="text-secondary">
					Group related ideas. Create a project, then open it to see its own board and add ideas
					straight into it. To move an existing idea, open it and pick the project.
				</dd>
			</div>
			<div>
				<dt class="font-medium"><a class="link-hover" href="/app/shipped">Shipped</a></dt>
				<dd class="text-secondary">
					Everything you've finished, with the date and how long it took. Open an idea to add a link
					to it.
				</dd>
			</div>
			<div>
				<dt class="font-medium">Search</dt>
				<dd class="text-secondary">
					The search box in the top bar finds ideas by title, note, step or tag on whichever page
					you're on.
				</dd>
			</div>
		</dl>
	</section>

	<section aria-labelledby="g-tips" class="reveal bg-base-200 rounded-2xl p-5" {@attach inview}>
		<h2 id="g-tips" class="mb-2 font-semibold">A few tips</h2>
		<ul class="text-secondary list-disc space-y-1 pl-5 text-sm">
			<li>Capture first, sort later. A messy Inbox is fine.</li>
			<li>Park ideas instead of deleting them; you might come back to them.</li>
			<li>
				The theme menu in the top bar offers system, light and dark. System follows your device.
			</li>
			<li>This guide is always one click away: the ? button in the top bar.</li>
		</ul>
	</section>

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
