import { describe, expect, it } from 'vitest';
import { cleanTags } from './tags.ts';

describe('cleanTags', () => {
	it('splits on commas, tidies and removes repeats', () => {
		expect(cleanTags(' Web, #Game,, web , side   project ')).toEqual([
			'web',
			'game',
			'side project'
		]);
		expect(cleanTags('  ')).toEqual([]);
	});
	it('limits the length and the number', () => {
		expect(() => cleanTags('x'.repeat(31))).toThrow('at most 30');
		expect(() => cleanTags([...Array(11).keys()].join(','))).toThrow('at most 10');
	});
});
