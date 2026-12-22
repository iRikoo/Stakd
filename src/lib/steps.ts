import type { Stage } from '#lib/stages.ts';

export type Step = { id: string; text: string; done: boolean };

/** The first step still to do. This is the "next step" a card shows. */
export function nextStep(steps: readonly Step[]): Step | null {
	return steps.find((s) => !s.done) ?? null;
}

export function doneCount(steps: readonly Step[]): number {
	return steps.filter((s) => s.done).length;
}

/** One row of the Next steps list: a building idea and its first step to do. */
export type UpNext<T> = { idea: T; step: Step };

/**
 * The next step of every idea in Building, in the order given. Ideas in `skip` are left out:
 * they are already under Pick up again, with the same step.
 */
export function upNext<T extends { id: string; stage: Stage; steps: readonly Step[] }>(
	ideas: readonly T[],
	skip: ReadonlySet<string> = new Set()
): UpNext<T>[] {
	return ideas.flatMap((idea) => {
		const step = idea.stage === 'building' && !skip.has(idea.id) ? nextStep(idea.steps) : null;
		return step ? [{ idea, step }] : [];
	});
}
