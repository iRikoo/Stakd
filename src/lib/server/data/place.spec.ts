import { describe, expect, it } from 'vitest';
import { place, type Placed } from './place.ts';

const NOW = 1_000_000;
const column: Placed[] = [
	{ id: 'a', position: 300 },
	{ id: 'b', position: 200 },
	{ id: 'c', position: 100 }
];

/** The column's order once the changes are saved. */
function after(order: Placed[], changes: Map<string, number>): string[] {
	const merged = new Map([...order.map((o) => [o.id, o.position] as const), ...changes]);
	return [...merged].sort((x, y) => y[1] - x[1]).map(([id]) => id);
}

describe('place', () => {
	it('goes before or after a neighbour, changing one idea', () => {
		const before = place(column, 'c', { before: 'b' }, NOW);
		expect([...before.keys()]).toEqual(['c']);
		expect(after(column, before)).toEqual(['a', 'c', 'b']);
		expect(after(column, place(column, 'a', { after: 'b' }, NOW))).toEqual(['b', 'a', 'c']);
	});
	it('goes to both ends', () => {
		expect(after(column, place(column, 'c', {}, NOW))).toEqual(['c', 'a', 'b']);
		expect(after(column, place(column, 'c', { before: 'a' }, NOW))).toEqual(['c', 'a', 'b']);
		expect(after(column, place(column, 'a', { after: 'c' }, NOW))).toEqual(['b', 'c', 'a']);
	});
	it('takes an idea from another column, also when this one is empty', () => {
		expect(after(column, place(column, 'x', { after: 'a' }, NOW))).toEqual(['a', 'x', 'b', 'c']);
		expect(place([], 'x', {}, NOW)).toEqual(new Map([['x', NOW]]));
	});
	it('goes to the top when the neighbour is gone', () => {
		expect(after(column, place(column, 'c', { before: 'gone' }, NOW))).toEqual(['c', 'a', 'b']);
		expect(after(column, place(column, 'c', { after: 'gone' }, NOW))).toEqual(['c', 'a', 'b']);
	});
	it('stays above an idea placed later than the clock says', () => {
		const ahead = [{ id: 'a', position: NOW + 5 }];
		expect(after(ahead, place(ahead, 'x', {}, NOW))).toEqual(['x', 'a']);
	});
	it('makes room between ideas with the same position', () => {
		const tied = ['a', 'b', 'c'].map((id) => ({ id, position: 100 }));
		expect(after(tied, place(tied, 'x', { after: 'a' }, NOW))).toEqual(['a', 'x', 'b', 'c']);
	});
	it('never runs out of room in the same gap', () => {
		const t = 1_797_999_284_270;
		let order: Placed[] = ['a', 'b', 'c'].map((id, i) => ({ id, position: t - i }));
		for (let i = 0; i < 200; i++) {
			// Always the last idea into the gap right under the first.
			const [first, second, last] = order.map((o) => o.id);
			const changes = place(order, last, { after: first }, t);
			expect(after(order, changes)).toEqual([first, last, second]);
			order = order
				.map((o) => ({ ...o, position: changes.get(o.id) ?? o.position }))
				.sort((x, y) => y.position - x.position);
		}
	});
});
