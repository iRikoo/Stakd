import { describe, expect, it } from 'vitest';
import { shortDate } from './age.ts';
import { byYear, tookLabel } from './shipped.ts';

const d = (s: string) => new Date(s);

describe('tookLabel', () => {
	it('counts from the day the idea was added', () => {
		expect(tookLabel(d('2026-12-01T08:00Z'), d('2026-12-01T20:00Z'))).toBe('Same day');
		expect(tookLabel(d('2026-12-01T08:00Z'), d('2026-12-02T08:00Z'))).toBe('Took 1 day');
		expect(tookLabel(d('2026-12-01T08:00Z'), d('2026-12-22T08:00Z'))).toBe('Took 3 weeks');
	});
});

describe('shortDate and byYear', () => {
	const newYear = d('2026-12-31T20:00Z');
	it('follow the time zone', () => {
		expect(shortDate(newYear, 'UTC')).toBe('Dec 31, 2026');
		expect(shortDate(newYear, 'Asia/Manila')).toBe('Jan 1, 2027');
		expect(byYear([{ shippedAt: newYear }], 'Asia/Manila')[0].year).toBe('2027');
	});
	it('groups by year and keeps the order', () => {
		const list = ['2026-06-01', '2026-01-01', '2025-03-01'].map((s) => ({ shippedAt: d(s) }));
		expect(byYear(list, 'UTC')).toEqual([
			{ year: '2026', items: [list[0], list[1]] },
			{ year: '2025', items: [list[2]] }
		]);
	});
});
