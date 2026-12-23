<script lang="ts">
	import { tick } from 'svelte';
	import type { Stage } from '#lib/stages.ts';
	import { sampleIdeas, stages } from './sample-ideas.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import { inview } from '#lib/inview.ts';
	import StageTrack from '#lib/components/StageTrack.svelte';

	// One lap of the loop. Every column ends a lap with as many cards as it started with, and never
	// holds more than three, so the board can run forever without changing height.
	const LAP: [from: Stage, to: Stage][] = [
		['building', 'shipped'],
		['planned', 'building'],
		['exploring', 'planned'],
		['idea', 'exploring'],
		['shipped', 'idea'],
		['exploring', 'parked'],
		['parked', 'exploring']
	];
	const META: Record<Stage, string> = {
		idea: 'Added just now',
		exploring: '3 notes',
		planned: 'Scope drafted',
		building: '4 of 9 tasks done',
		shipped: 'Live',
		parked: 'Revisit in spring'
	};
	const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

	let ideas = $state.raw(sampleIdeas);
	let moving = $state<string | null>(null);
	// True until the entrance animations are done and the loop takes over.
	let intro = $state(true);

	const ideasFor = (id: Stage) => ideas.filter((i) => i.stage === id);

	/** Moves the top card of `from` to the end of `to`. Resolves to false if nobody could see it. */
	async function advance(board: HTMLElement, [from, to]: [Stage, Stage]): Promise<boolean> {
		const idea = ideas.find((i) => i.stage === from);
		if (!idea) return false;
		const notes = () => [...board.querySelectorAll<HTMLElement>('[data-idea]')];
		// Small screens hide some columns.
		const shown = (id: Stage) =>
			!!board.querySelector<HTMLElement>(`[data-stage="${id}"]`)?.offsetWidth;
		const leaves = shown(from);
		const arrives = shown(to);
		// A shipped card doesn't travel back to Idea: it fades out and a fresh idea fades in.
		const glides = leaves && arrives && from !== 'shipped';

		if (leaves && !glides) {
			const card = notes().find((n) => n.dataset.idea === idea.title);
			await card
				?.animate({ opacity: 0 }, { duration: 300, fill: 'forwards' })
				.finished.catch(() => {});
		}

		const before = new Map(notes().map((n) => [n.dataset.idea, n.getBoundingClientRect()]));
		moving = arrives ? idea.title : null;
		ideas = [...ideas.filter((i) => i !== idea), { ...idea, stage: to, meta: META[to] }];
		await tick();

		for (const note of notes()) {
			const old = before.get(note.dataset.idea);
			const now = note.getBoundingClientRect();
			if (!now.width) continue;
			if (note.dataset.idea === idea.title) {
				if (glides && old) {
					const at = `translate(${old.x - now.x}px, ${old.y - now.y}px)`;
					note.animate(
						[
							{ transform: at },
							{ transform: `${at} translateY(-6px) rotate(-2deg)`, offset: 0.2 },
							{ transform: 'translateY(-6px) rotate(-1deg)', offset: 0.8 },
							{ transform: 'none' }
						],
						{ duration: 1000, easing: 'ease-in-out' }
					);
				} else {
					note.animate({ opacity: [0, 1] }, { duration: 400 });
				}
				// The newest progress segment fills in as the card lands.
				note
					.querySelectorAll('i')
					[stages.findIndex((s) => s.id === to)]?.animate(
						{ transform: ['scaleX(0)', 'none'] },
						{ duration: 400, delay: glides ? 900 : 200, easing: EASE, fill: 'backwards' }
					);
			} else if (old?.width && (old.x !== now.x || old.y !== now.y)) {
				note.animate(
					{ transform: [`translate(${old.x - now.x}px, ${old.y - now.y}px)`, 'none'] },
					{ duration: 500, delay: 250, easing: EASE, fill: 'backwards' }
				);
			}
		}
		return leaves || arrives;
	}

	/** Runs the loop while the board is on screen. Reduced motion keeps the board still. */
	function loop(board: HTMLElement) {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let timer: ReturnType<typeof setTimeout>;
		let stopped = false;
		let step = 0;
		const later = (ms: number) => {
			if (!stopped) timer = setTimeout(run, ms);
		};
		async function run() {
			const { top, bottom } = board.getBoundingClientRect();
			if (!('inview' in board.dataset) || document.hidden || bottom < 0 || top > innerHeight) {
				return later(400);
			}
			if (intro) {
				if (step++ === 0) return later(2000);
				step = 0;
				intro = false;
			}
			const seen = await advance(board, LAP[step]);
			step = (step + 1) % LAP.length;
			later(seen ? 1700 : 0);
		}
		later(0);
		return () => {
			stopped = true;
			clearTimeout(timer);
		};
	}
</script>

{#snippet body(idea: (typeof sampleIdeas)[number])}
	<!-- Always two lines tall, so every card is the same height and the board never resizes. -->
	<p class="line-clamp-2 min-h-[2.7em] text-[0.8125rem] leading-[1.35] font-medium">{idea.title}</p>
	<p class="text-base-content/70 mt-1 truncate text-[0.6875rem]">{idea.meta}</p>
	<div class="mt-3"><StageTrack stage={idea.stage} /></div>
{/snippet}

<!-- Decorative preview: exposed as a single labelled image, inner content hidden. -->
<section class="mx-auto max-w-[70rem] px-6 pb-24 sm:pb-32">
	<div
		class={[
			'window bg-base-200 border-base-content/10 overflow-hidden rounded-[1.25rem] border',
			intro && 'intro'
		]}
		role="img"
		aria-label="Preview of the idea board, with ideas moving from stage to stage"
		{@attach inview}
		{@attach loop}
	>
		<div
			aria-hidden="true"
			class="border-base-content/10 flex h-12 items-center gap-2 border-b px-4"
		>
			<span class="light bg-base-300 size-3 rounded-full" style="--c:#ff5f57;--n:0"></span>
			<span class="light bg-base-300 size-3 rounded-full" style="--c:#febc2e;--n:1"></span>
			<span class="light bg-base-300 size-3 rounded-full" style="--c:#28c840;--n:2"></span>
			<span class="ml-3 text-[0.8125rem] font-semibold">Board</span>
			<span class="summary text-secondary ml-2 hidden text-xs tabular-nums sm:inline">
				{ideas.length} ideas · {ideasFor('building').length} building · {ideasFor('shipped').length} shipped
			</span>
		</div>
		<div
			aria-hidden="true"
			class="grid grid-cols-2 items-start gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6"
		>
			{#each stages as stage, n (stage.id)}
				<!-- Planned and Building always show, so the moving card is visible on phones. -->
				<div
					data-stage={stage.id}
					class={n === 2 || n === 3 ? '' : n === 1 ? 'hidden sm:block' : 'hidden lg:block'}
				>
					<div
						class="col-head text-secondary mb-3 flex items-center gap-2 px-1 text-xs font-semibold"
						style="--n:{n}"
					>
						<i
							class={['dot size-2 rounded-full', stage.id === 'building' && 'live']}
							style:background={stageColor[stage.id]}
							style:color={stageColor[stage.id]}
						></i>
						{stage.label}
						{#key ideasFor(stage.id).length}
							<span class={['ml-auto font-medium tabular-nums', !intro && 'tick']}>
								{ideasFor(stage.id).length}
							</span>
						{/key}
					</div>
					<!-- Room for the fullest column: two cards on a phone, three once Exploring shows. -->
					<div
						class="flex min-h-[12.5rem] flex-col gap-2 sm:min-h-[18.8125rem] {stage.id === 'parked'
							? 'opacity-60'
							: ''}"
					>
						{#each ideasFor(stage.id) as idea, j (idea.title)}
							<div
								class={[
									'note rounded-xl p-3',
									idea.title === moving && 'moving',
									idea.stage === 'shipped' && 'shipped'
								]}
								style="--d:{n * 60 + j * 50}ms"
								data-idea={idea.title}
							>
								{@render body(idea)}
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.window {
		box-shadow: 0 24px 48px -24px rgb(0 0 0 / 0.2);
	}
	/* The window rises and settles, then its cards drop in column by column. */
	.window:global([data-pending]) {
		opacity: 0;
		transform: translateY(24px) scale(0.98);
	}
	.window:global([data-inview]) {
		animation: settle 0.7s cubic-bezier(0.22, 1, 0.36, 1) backwards;
	}
	.window:global([data-pending]) .note {
		opacity: 0;
	}
	.intro:global([data-inview]) .note {
		animation: drop 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		animation-delay: calc(0.25s + var(--d));
	}
	.note {
		position: relative;
		background: light-dark(#fff, var(--color-base-300));
		box-shadow: 0 0 0 1px color-mix(in oklab, var(--color-base-content) 7%, transparent);
		transition:
			transform 0.18s cubic-bezier(0.22, 1, 0.36, 1),
			box-shadow 0.4s ease;
	}
	@media (hover: hover) {
		.note:hover {
			transform: translateY(-2px);
		}
	}
	/* The card on the move sits above the rest, ringed and lifted. */
	.moving {
		z-index: 1;
		box-shadow:
			0 0 0 1.5px var(--color-primary),
			0 12px 24px -12px rgb(0 0 0 / 0.3);
	}
	@keyframes settle {
		from {
			opacity: 0;
			transform: translateY(24px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.note,
		.window:global([data-inview]),
		.intro:global([data-inview]) .note {
			animation: none;
			transition: none;
		}
	}
	/* Second pass: headers, lights, progress bars and a few moments after the card lands. */
	.window:global([data-pending]) .col-head,
	.window:global([data-pending]) .summary {
		opacity: 0;
	}
	.window:global([data-inview]) .col-head {
		animation: head-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		animation-delay: calc(0.15s + var(--n) * 60ms);
	}
	.window:global([data-inview]) .col-head .dot {
		animation: dot-pop 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) backwards;
		animation-delay: calc(0.25s + var(--n) * 60ms);
	}
	.window:global([data-inview]) .summary {
		animation: head-in 0.5s ease-out 0.35s backwards;
	}
	.light {
		transition: background-color 0.3s ease;
	}
	.window:global([data-inview]) .light {
		animation: light-on 0.5s ease-out backwards;
		animation-delay: calc(0.3s + var(--n) * 90ms);
		background-color: var(--c);
	}
	/* Each card's track fills left to right just after the card drops in. */
	.note :global(i) {
		transform-origin: left;
	}
	.intro:global([data-inview]) .note :global(i) {
		animation: fill 0.35s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		animation-delay: calc(0.5s + var(--d));
	}
	/* A count bumps when it changes. */
	.tick {
		animation: tick 0.45s ease-out;
	}
	.window:global([data-inview]) .live {
		animation: breathe 2.2s ease-out 2.2s infinite;
	}
	/* Shipped cards catch a light sweep once. */
	.shipped {
		overflow: hidden;
	}
	.shipped::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			105deg,
			transparent 35%,
			color-mix(in oklab, #34c759 18%, transparent) 50%,
			transparent 65%
		);
		transform: translateX(-100%);
		pointer-events: none;
	}
	.window:global([data-inview]) .shipped::after {
		animation: sweep 1.1s ease-in-out 1.4s backwards;
	}
	@keyframes head-in {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
	}
	@keyframes dot-pop {
		from {
			transform: scale(0);
		}
	}
	@keyframes light-on {
		from {
			background-color: var(--color-base-300);
		}
	}
	@keyframes fill {
		from {
			transform: scaleX(0);
		}
	}
	@keyframes tick {
		40% {
			transform: translateY(-3px) scale(1.25);
			color: var(--color-primary);
		}
	}
	@keyframes breathe {
		0% {
			box-shadow: 0 0 0 0 color-mix(in oklab, currentColor 50%, transparent);
		}
		70%,
		100% {
			box-shadow: 0 0 0 5px color-mix(in oklab, currentColor 0%, transparent);
		}
	}
	@keyframes sweep {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(100%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.window:global([data-inview]) .col-head,
		.window:global([data-inview]) .col-head .dot,
		.window:global([data-inview]) .summary,
		.window:global([data-inview]) .light,
		.intro:global([data-inview]) .note :global(i),
		.window:global([data-inview]) .live,
		.window:global([data-inview]) .shipped::after {
			animation: none;
		}
	}
</style>
