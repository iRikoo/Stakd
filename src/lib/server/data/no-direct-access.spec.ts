import { describe, expect, it } from 'vitest';
import { findViolations, importsTables } from './scan-direct-access.ts';

describe('no direct table access', () => {
	it('no file outside the data, db and test folders imports the tables', () => {
		expect(findViolations(process.cwd())).toEqual([]);
	});

	it('the matcher flags bad samples', () => {
		const bad = [
			`import { projects } from '#lib/server/db/schema.ts';`,
			`import { ideas, user } from '../db/schema';`,
			`import { user } from '#lib/server/db/schema.ts';`,
			`import type { ideas } from '../../server/db/schema.ts';`
		];
		for (const s of bad) expect(importsTables(s), s).toBe(true);
	});

	it('the matcher passes good samples', () => {
		const good = [
			`import { createIdea } from '#lib/server/data/index.ts';`,
			`import { user } from '../db/schema.ts';`,
			`import { something } from './projects.ts';`
		];
		for (const s of good) expect(importsTables(s), s).toBe(false);
	});
});
