import { describe, expect, it } from 'vitest';
import { doneCount, nextStep, upNext, type Step } from './steps.ts';
import type { Stage } from './stages.ts';

const step = (id: string, done = false): Step => ({ id, text: id, done });
const idea = (id: string, stage: Stage, steps: Step[]) => ({ id, stage, steps });

describe('nextStep and doneCount', () => {
	it('finds the first step to do and counts the rest', () => {
		const steps = [step('a', true), step('b'), step('c')];
		expect(nextStep(steps)?.id).toBe('b');
		expect(doneCount(steps)).toBe(1);
		expect(nextStep([step('a', true)])).toBeNull();
	});
});

describe('upNext', () => {
	it('takes the next step of each building idea, in order', () => {
		const list = [
			idea('one', 'building', [step('a', true), step('b')]),
			idea('planned', 'planned', [step('c')]),
			idea('two', 'building', [step('d'), step('e')])
		];
		expect(upNext(list).map((r) => [r.idea.id, r.step.id])).toEqual([
			['one', 'b'],
			['two', 'd']
		]);
	});
	it('leaves out ideas with nothing to do and the ones to skip', () => {
		const list = [
			idea('empty', 'building', []),
			idea('finished', 'building', [step('a', true)]),
			idea('quiet', 'building', [step('b')])
		];
		expect(upNext(list, new Set(['quiet']))).toEqual([]);
	});
});
