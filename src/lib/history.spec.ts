import { describe, expect, it } from 'vitest';
import { ideaHistory } from './history.ts';

const day = (n: number) => new Date(Date.UTC(2026, 10, n, 12));
const now = day(30);
const idea = { createdAt: day(1), shippedAt: null };

describe('ideaHistory', () => {
	it('starts in Idea and counts up to now', () => {
		expect(ideaHistory({ ...idea, stage: 'idea' }, [], now)).toEqual([
			{ stage: 'idea', at: day(1), stayed: '4 weeks' }
		]);
	});
	it('shows how long each stage took, but not time since shipping', () => {
		const moves = [
			{ from: 'idea', to: 'building', at: day(4) },
			{ from: 'building', to: 'shipped', at: day(4) }
		] as const;
		expect(ideaHistory({ ...idea, stage: 'shipped', shippedAt: day(4) }, moves, now)).toEqual([
			{ stage: 'idea', at: day(1), stayed: '3 days' },
			{ stage: 'building', at: day(4), stayed: 'less than a day' },
			{ stage: 'shipped', at: day(4), stayed: null }
		]);
	});
	it('admits when an older move was not recorded', () => {
		expect(ideaHistory({ ...idea, stage: 'planned' }, [], now)).toEqual([
			{ stage: 'idea', at: day(1), stayed: null },
			{ stage: 'planned', at: null, stayed: null }
		]);
		const moves = [{ from: 'planned', to: 'building', at: day(20) }] as const;
		expect(ideaHistory({ ...idea, stage: 'building' }, moves, now)).toEqual([
			{ stage: 'idea', at: day(1), stayed: null },
			{ stage: 'planned', at: null, stayed: null },
			{ stage: 'building', at: day(20), stayed: '10 days' }
		]);
	});
});
