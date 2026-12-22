import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { decrypt, encrypt, parseKey } from './encryption.ts';

const newKey = () => parseKey(randomBytes(32).toString('base64url'));

describe('note encryption', () => {
	it('gives back exactly what went in', () => {
		const key = newKey();
		for (const text of ['Plain', '', '  spaced\n', 'é 📝 日本語', '😀'.repeat(20000)]) {
			expect(decrypt(encrypt(text, key), key)).toBe(text);
		}
	});

	it('hides the text, and never looks the same twice', () => {
		const key = newKey();
		const a = encrypt('secret idea', key);
		expect(a).not.toContain('secret');
		expect(Buffer.from(a.slice(3), 'base64').toString('latin1')).not.toContain('secret');
		expect(encrypt('secret idea', key)).not.toBe(a);
	});

	it('refuses another key, changed data and text that was never encrypted', () => {
		const key = newKey();
		const stored = encrypt('secret idea', key);
		const raw = Buffer.from(stored.slice(3), 'base64');
		raw[raw.length - 1] ^= 1;
		expect(() => decrypt(stored, newKey())).toThrow();
		expect(() => decrypt('v1:' + raw.toString('base64'), key)).toThrow();
		expect(() => decrypt('v1:AAAA', key)).toThrow();
		expect(() => decrypt('secret idea', key)).toThrow('not encrypted');
	});

	it('only accepts a 32-byte key', () => {
		for (const bad of [undefined, '', 'short', randomBytes(16).toString('base64url')]) {
			expect(() => parseKey(bad)).toThrow('NOTES_KEY');
		}
	});
});
