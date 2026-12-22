import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { customType } from 'drizzle-orm/mysql-core';

// Stored as "v1:" + base64(nonce, tag, ciphertext), using AES-256-GCM.
const PREFIX = 'v1:';
const NONCE = 12;
const TAG = 16;

export function parseKey(raw: string | undefined): Buffer {
	const key = Buffer.from(raw ?? '', 'base64url');
	if (key.length !== 32) {
		throw new Error('NOTES_KEY must be 32 random bytes in base64url. See the README.');
	}
	return key;
}

export function encrypt(text: string, key: Buffer): string {
	const nonce = randomBytes(NONCE);
	const cipher = createCipheriv('aes-256-gcm', key, nonce, { authTagLength: TAG });
	const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
	return PREFIX + Buffer.concat([nonce, cipher.getAuthTag(), data]).toString('base64');
}

export function decrypt(stored: string, key: Buffer): string {
	if (!stored.startsWith(PREFIX)) throw new Error('Stored text is not encrypted');
	const raw = Buffer.from(stored.slice(PREFIX.length), 'base64');
	const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, NONCE), {
		authTagLength: TAG
	});
	decipher.setAuthTag(raw.subarray(NONCE, NONCE + TAG));
	return Buffer.concat([decipher.update(raw.subarray(NONCE + TAG)), decipher.final()]).toString(
		'utf8'
	);
}

// Set by the db client. The schema can't read it itself, because drizzle-kit loads the
// schema outside SvelteKit.
let notesKey: Buffer | undefined;

export function setNotesKey(raw: string | undefined): void {
	notesKey = parseKey(raw);
}

function currentKey(): Buffer {
	if (!notesKey) throw new Error('NOTES_KEY has not been set');
	return notesKey;
}

/**
 * Text that is encrypted in the database and plain in the app. The same text is stored
 * differently each time, so SQL can't filter, sort or search on it: do that after reading.
 */
export const encryptedText = customType<{ data: string; driverData: string }>({
	dataType: () => 'mediumtext',
	toDriver: (text) => encrypt(text, currentKey()),
	fromDriver: (stored) => decrypt(stored, currentKey())
});
