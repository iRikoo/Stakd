import { describe, expect, it } from 'vitest';
import { boardSummary } from './board-summary.ts';

const of = (...stages: ('idea' | 'building' | 'shipped')[]) => stages.map((stage) => ({ stage }));

describe('boardSummary', () => {
	it('shows only the total when nothing is building or shipped', () => {
		expect(boardSummary([])).toBe('0 ideas');
		expect(boardSummary(of('idea', 'idea'))).toBe('2 ideas');
	});
	it('uses the singular for one idea', () => {
		expect(boardSummary(of('idea'))).toBe('1 idea');
		expect(boardSummary(of('building'))).toBe('1 idea · 1 building');
	});
	it('leaves out zero parts', () => {
		expect(boardSummary(of('idea', 'building', 'building'))).toBe('3 ideas · 2 building');
		expect(boardSummary(of('idea', 'shipped'))).toBe('2 ideas · 1 shipped');
		expect(boardSummary(of('building', 'shipped', 'idea'))).toBe(
			'3 ideas · 1 building · 1 shipped'
		);
	});
});
