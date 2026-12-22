import { describe, expect, it } from 'vitest';
import { cleanLink } from './link.ts';

describe('cleanLink', () => {
	it('keeps web addresses and adds https when it is missing', () => {
		expect(cleanLink('https://example.com/a?b=1')).toBe('https://example.com/a?b=1');
		expect(cleanLink('http://example.com')).toBe('http://example.com/');
		expect(cleanLink('  github.com/me/app ')).toBe('https://github.com/me/app');
		expect(cleanLink('localhost:5173')).toBe('https://localhost:5173/');
	});
	it('treats blank as no link', () => {
		expect(cleanLink('  ')).toBeNull();
		expect(cleanLink(null)).toBeNull();
	});
	it.each([
		'javascript:alert(1)',
		'JavaScript://example.com/%0aalert(1)',
		'data:text/html,hi',
		'ftp://example.com',
		'mailto:me@example.com',
		'https://user:pass@example.com',
		'just some words',
		'hello'
	])('refuses %s', (bad) => {
		expect(() => cleanLink(bad)).toThrow('Enter a web address');
	});
	it('refuses a very long link', () => {
		expect(() => cleanLink('example.com/' + 'x'.repeat(500))).toThrow('at most 500');
	});
});
