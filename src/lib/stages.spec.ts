import { describe, expect, it } from 'vitest';
import { STAGES, STAGE_LABELS, isStage } from './stages.ts';

describe('stages', () => {
	it('lists stages in order', () => {
		expect([...STAGES]).toEqual(['idea', 'exploring', 'planned', 'building', 'shipped', 'parked']);
	});

	it('has a label for every stage', () => {
		expect(STAGE_LABELS).toEqual({
			idea: 'Idea',
			exploring: 'Exploring',
			planned: 'Planned',
			building: 'Building',
			shipped: 'Shipped',
			parked: 'Parked'
		});
	});

	it('isStage narrows only known stages', () => {
		expect(isStage('idea')).toBe(true);
		expect(isStage('done')).toBe(false);
		expect(isStage(1)).toBe(false);
	});
});
