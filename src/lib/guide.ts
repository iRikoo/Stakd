import type { Stage } from '#lib/stages.ts';

/**
 * Where someone is with the board's "Get started" checklist: `started` once it has shown, `seen`
 * once it is hidden or finished. Read on the server so the checklist never flashes.
 */
export const GUIDE_COOKIE = 'guide';
export type GuideState = 'started' | 'seen';

export type FirstStep = 'add' | 'move' | 'step' | 'project';

/** In the order they can be done: a card only offers a next step once its idea has moved. */
export const FIRST_STEPS: readonly { id: FirstStep; title: string; text: string }[] = [
	{
		id: 'add',
		title: 'Add an idea',
		text: 'Type it in the “Add an idea…” bar and press Enter. A title is enough.'
	},
	{
		id: 'move',
		title: 'Move it to another stage',
		text: 'Pick a new stage from the small menu on its card. With a mouse, you can also drag the card.'
	},
	{
		id: 'step',
		title: 'Give it a next step',
		text: 'On a card in Exploring, Planned or Building, choose “Add a next step” and write the one thing to do next.'
	},
	{
		id: 'project',
		title: 'Put it in a project',
		text: 'Create a project first. Then open your idea, pick the project and save.'
	}
];

type Saved = { stage: Stage; steps: readonly unknown[]; projectId: string | null };

/** The first steps already taken, worked out from what is saved. */
export function doneSteps(ideas: readonly Saved[]): FirstStep[] {
	const done: Record<FirstStep, boolean> = {
		add: ideas.length > 0,
		move: ideas.some((i) => i.stage !== 'idea'),
		step: ideas.some((i) => i.steps.length > 0),
		project: ideas.some((i) => i.projectId !== null)
	};
	return FIRST_STEPS.map((s) => s.id).filter((id) => done[id]);
}

/**
 * What the board shows (`done` is null when the checklist stays hidden) and what to remember.
 * A finished checklist shows one last time to say so. The page marks it as seen then, not the
 * server, because hovering a link to the board already loads it.
 */
export function checklist(
	cookie: string | undefined | null,
	ideas: readonly Saved[]
): { done: FirstStep[] | null; remember: GuideState | null } {
	if (cookie === 'seen') return { done: null, remember: null };
	const done = doneSteps(ideas);
	const started = cookie === 'started';
	if (done.length === FIRST_STEPS.length && !started) return { done: null, remember: 'seen' };
	return { done, remember: started ? null : 'started' };
}
