import { describe, expect, it } from 'vitest';
import { passwordOk, passwordRules } from './password.ts';

const missing = (pw: string) =>
	passwordRules(pw)
		.filter((r) => !r.met)
		.map((r) => r.id);

describe('password rules', () => {
	it('accepts a password that meets all five', () => {
		for (const pw of ['Abcdef1!', 'Correct-Horse-7', 'Ñandú_2026']) {
			expect(missing(pw), pw).toEqual([]);
			expect(passwordOk(pw)).toBe(true);
		}
	});

	it('names the rule that is missing', () => {
		expect(missing('Abcde1!')).toEqual(['length']);
		expect(missing('abcdef1!')).toEqual(['upper']);
		expect(missing('ABCDEF1!')).toEqual(['lower']);
		expect(missing('Abcdefg!')).toEqual(['number']);
		expect(missing('Abcdefg1')).toEqual(['special']);
	});

	it('does not count a space as a special character', () => {
		expect(missing('Abcdef 1')).toEqual(['special']);
	});

	it('refuses anything that is not text', () => {
		expect(passwordOk(undefined)).toBe(false);
		expect(passwordOk(12345678)).toBe(false);
	});
});
