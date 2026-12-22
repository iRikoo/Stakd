export type Step = { id: string; text: string; done: boolean };

/** The first step still to do. This is the "next step" a card shows. */
export function nextStep(steps: readonly Step[]): Step | null {
	return steps.find((s) => !s.done) ?? null;
}

export function doneCount(steps: readonly Step[]): number {
	return steps.filter((s) => s.done).length;
}
