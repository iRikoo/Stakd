import { describe, expect, it } from 'vitest';
import { parseTheme, themeAttr, themeRedirect } from './theme.ts';

describe('parseTheme', () => {
	it('accepts light and dark', () => {
		expect(parseTheme('light')).toBe('light');
		expect(parseTheme('dark')).toBe('dark');
	});
	it('rejects anything else', () => {
		expect(parseTheme('blue')).toBeNull();
		expect(parseTheme('')).toBeNull();
		expect(parseTheme(undefined)).toBeNull();
		expect(parseTheme(null)).toBeNull();
	});
});

describe('themeAttr', () => {
	it('gives the html attribute or nothing', () => {
		expect(themeAttr('light')).toBe(' data-theme="notes-light"');
		expect(themeAttr('dark')).toBe(' data-theme="notes-dark"');
		expect(themeAttr(null)).toBe('');
	});
});

describe('themeRedirect', () => {
	const origin = 'http://localhost:5173';
	it('returns the same-origin path and query', () => {
		expect(themeRedirect('http://localhost:5173/app/list?q=a', origin)).toBe('/app/list?q=a');
	});
	it('falls back to /app', () => {
		expect(themeRedirect('http://evil.example/app/list', origin)).toBe('/app');
		expect(themeRedirect(null, origin)).toBe('/app');
		expect(themeRedirect('not a url', origin)).toBe('/app');
		expect(themeRedirect('http://localhost:5173//evil.com', origin)).toBe('/app');
		expect(themeRedirect('http://localhost:5173//evil.com/x?a=1', origin)).toBe('/app');
	});
});
