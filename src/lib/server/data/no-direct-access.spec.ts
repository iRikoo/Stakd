import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { findViolations, importsSchema } from './scan-direct-access.ts';

const root = fileURLToPath(new URL('../../../../', import.meta.url));

describe('no direct table access', () => {
	it('no file outside the data, db and test folders imports the schema', () => {
		expect(findViolations(root)).toEqual([]);
	});

	it('the matcher flags bad samples', () => {
		const bad = [
			`import { projects } from '#lib/server/db/schema.ts';`,
			`import { ideas, user } from '../db/schema';`,
			`import * as s from '../db/schema';`,
			`import s from '../../db/schema.ts';`,
			`import type { ideas } from '../../server/db/schema.ts';`,
			`export * from '../db/schema';`,
			`export { projects } from '$lib/server/db/schema.ts';`,
			`const s = await import('../db/schema');`,
			`import '../db/schema';`,
			`import { ideas } from '#lib/server/db/schema.js';`,
			`import * as s from './db/schema/index.ts';`,
			`<script lang="ts">\n\timport * as s from '$lib/server/db/schema.ts';\n</script>`
		];
		for (const s of bad) expect(importsSchema(s), s).toBe(true);
	});

	it('the matcher passes good samples', () => {
		const good = [
			`import { createIdea } from '#lib/server/data/index.ts';`,
			`import { something } from './projects.ts';`,
			`import { x } from '../db/schema-helpers.ts';`
		];
		for (const s of good) expect(importsSchema(s), s).toBe(false);
	});

	it('files in the data folder are allowed to import the schema', () => {
		const files = findViolations(root);
		expect(files.some((f) => f.startsWith('src/lib/server/data/'))).toBe(false);
	});
});
