import { describe, expect, it } from 'vitest';
import { checklist, doneSteps, FIRST_STEPS } from './guide.ts';
import type { Stage } from './stages.ts';

const idea = (over: { stage?: Stage; steps?: unknown[]; projectId?: string | null } = {}) => ({
	stage: 'idea' as Stage,
	steps: [],
	projectId: null,
	...over
});
const all = [idea({ stage: 'building', steps: [{}], projectId: 'p' })];

describe('doneSteps', () => {
	it('has nothing done before the first idea', () => {
		expect(doneSteps([])).toEqual([]);
	});

	it('ticks each step from what is saved', () => {
		expect(doneSteps([idea()])).toEqual(['add']);
		expect(doneSteps([idea({ stage: 'parked' })])).toEqual(['add', 'move']);
		expect(doneSteps([idea({ steps: [{}] })])).toEqual(['add', 'step']);
		expect(doneSteps([idea({ projectId: 'p' })])).toEqual(['add', 'project']);
	});

	it('counts steps done on different ideas', () => {
		const ideas = [idea({ stage: 'planned' }), idea({ steps: [{}] }), idea({ projectId: 'p' })];
		expect(doneSteps(ideas)).toEqual(FIRST_STEPS.map((s) => s.id));
	});
});

describe('checklist', () => {
	it('shows for a new person and remembers it was started', () => {
		expect(checklist(undefined, [])).toEqual({ done: [], remember: 'started' });
	});

	it('keeps showing while something is left', () => {
		expect(checklist('started', [idea()])).toEqual({ done: ['add'], remember: null });
	});

	it('stays hidden once hidden', () => {
		expect(checklist('seen', [])).toEqual({ done: null, remember: null });
	});

	it('still shows when the last step was just done, so it can say so', () => {
		expect(checklist('started', all).done).toHaveLength(4);
		// The page marks it as seen once it is really on screen, not when a link preloads it.
		expect(checklist('started', all).remember).toBeNull();
	});

	it('never shows to someone who had already done everything', () => {
		expect(checklist(undefined, all)).toEqual({ done: null, remember: 'seen' });
	});
});
