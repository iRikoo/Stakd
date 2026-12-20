import { describe, expect, it } from 'vitest';
import { injectTheme, parseTheme, themeAttr, themeRedirect } from './theme.ts';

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
		expect(themeRedirect('http://localhost:5173/\\evil.com', origin)).toBe('/app');
	});
});

describe('injectTheme', () => {
	it('fills the placeholder on the html tag', () => {
		expect(injectTheme('<html lang="en"%app.theme%><head>', ' data-theme="notes-dark"')).toBe(
			'<html lang="en" data-theme="notes-dark"><head>'
		);
		expect(injectTheme('<html lang="en"%app.theme%>', '')).toBe('<html lang="en">');
	});
	it('leaves a chunk without the html tag alone, even if user text has the placeholder', () => {
		const chunk = '<input value="%app.theme%">';
		expect(injectTheme(chunk, ' data-theme="notes-dark"')).toBe(chunk);
	});
});
