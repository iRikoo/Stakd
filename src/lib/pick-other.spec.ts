import { expect, it } from 'vitest';
import { pickOther } from './pick-other.ts';

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

it('never repeats the current item while there are others', () => {
	expect([0, 0.5, 0.99].map((r) => pickOther(items, 'b', () => r)?.id)).toEqual(['a', 'c', 'c']);
});
it('reaches every item', () => {
	expect([0, 0.4, 0.99].map((r) => pickOther(items, null, () => r)?.id)).toEqual(['a', 'b', 'c']);
});
it('handles one item and none', () => {
	expect(pickOther([items[0]], 'a')?.id).toBe('a');
	expect(pickOther([], null)).toBeNull();
});
