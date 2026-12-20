import { describe, expect, it } from 'vitest';
import { ageLabel } from './age.ts';

const now = new Date('2026-12-21T12:00:00Z');
const ago = (ms: number) => new Date(now.getTime() - ms);
const MIN = 60000;

describe('ageLabel', () => {
	it('uses the smallest sensible unit', () => {
		expect(ageLabel(ago(10_000), now)).toBe('now');
		expect(ageLabel(ago(5 * MIN), now)).toBe('5m');
		expect(ageLabel(ago(3 * 60 * MIN), now)).toBe('3h');
		expect(ageLabel(ago(2 * 24 * 60 * MIN), now)).toBe('2d');
		expect(ageLabel(ago(28 * 24 * 60 * MIN), now)).toBe('4w');
		expect(ageLabel(ago(190 * 24 * 60 * MIN), now)).toBe('6mo');
	});
	it('treats a future time as now', () => {
		expect(ageLabel(new Date(now.getTime() + MIN), now)).toBe('now');
	});
});
