import { describe, expect, it } from 'vitest';
import { quietIdeas, quietLabel } from './quiet-ideas.ts';
import type { Stage } from './stages.ts';

const now = new Date('2026-12-22T12:00:00Z');
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
const idea = (id: string, stage: Stage, days: number) => ({ id, stage, updatedAt: daysAgo(days) });
const ids = (list: { id: string }[]) => list.map((i) => i.id);

describe('quietIdeas', () => {
	it('keeps active ideas untouched for a week, longest first', () => {
		const list = [
			idea('week', 'building', 7),
			idea('fresh', 'building', 6.9),
			idea('month', 'exploring', 30),
			idea('fortnight', 'planned', 14)
		];
		expect(ids(quietIdeas(list, now))).toEqual(['month', 'fortnight', 'week']);
	});
	it('leaves out new, shipped and parked ideas', () => {
		const list = [idea('a', 'idea', 90), idea('b', 'shipped', 90), idea('c', 'parked', 90)];
		expect(quietIdeas(list, now)).toEqual([]);
	});
	it('stops at the limit', () => {
		const list = [10, 20, 30, 40].map((d) => idea(String(d), 'building', d));
		expect(ids(quietIdeas(list, now))).toEqual(['40', '30', '20']);
	});
});

describe('quietLabel', () => {
	it('uses days, then weeks, then months', () => {
		expect(quietLabel(daysAgo(7), now)).toBe('Quiet for 7 days');
		expect(quietLabel(daysAgo(14), now)).toBe('Quiet for 2 weeks');
		expect(quietLabel(daysAgo(59), now)).toBe('Quiet for 8 weeks');
		expect(quietLabel(daysAgo(60), now)).toBe('Quiet for 2 months');
	});
});
