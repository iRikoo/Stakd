import { describe, expect, it } from 'vitest';
import { assertLocalTestDb } from './db-guard.ts';

describe('db guard', () => {
	it('guard rejects non-local url', () => {
		expect(() => assertLocalTestDb('mysql://root:x@localhost:3307/local')).not.toThrow();
		expect(() => assertLocalTestDb('mysql://root:x@127.0.0.1:3307/local')).not.toThrow();
		expect(() => assertLocalTestDb('mysql://u:p@db.example.com:3307/x')).toThrow();
		expect(() => assertLocalTestDb('mysql://u:p@localhost:3306/x')).toThrow();
		expect(() => assertLocalTestDb('mysql://u:p@gateway01.tidbcloud.com:4000/x')).toThrow();
		expect(() => assertLocalTestDb('')).toThrow();
	});
});
