import { describe, expect, it } from 'vitest';
import { safeRedirect } from './safe-redirect';

describe('safeRedirect', () => {
	it('keeps same-origin paths', () => {
		expect(safeRedirect('/app/x?y=1')).toBe('/app/x?y=1');
		expect(safeRedirect('/login')).toBe('/login');
	});

	it.each([null, undefined, ''])('falls back for %j', (value) => {
		expect(safeRedirect(value)).toBe('/app');
	});

	it.each([
		'//evil.example',
		'/\\evil.example',
		'https://evil.example',
		'javascript:alert(1)',
		'app',
		'/\t/evil.example',
		'/\n/evil.example',
		'/\r/evil.example',
		'/\t\\evil.example'
	])('rejects hostile or relative value %j', (value) => {
		expect(safeRedirect(value)).toBe('/app');
	});

	it('uses a custom fallback', () => {
		expect(safeRedirect('https://x', '/')).toBe('/');
	});
});
