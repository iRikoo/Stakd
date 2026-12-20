import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkFile, findViolations, importsSchema, isScannable } from './scan-direct-access.ts';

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
			'const s = await import(`../db/schema`);',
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

	it('flags the db client outside allowed places', () => {
		const bad = [
			`import { db } from '#lib/server/db/index.ts';`,
			`import { db } from '#lib/server/db';`,
			`import { db } from '$lib/server/db/index.js';`,
			`import { db } from '../server/db';`,
			`import { db } from '../../lib/server/db/index';`
		];
		for (const s of bad) {
			expect(checkFile('src/routes/x/+page.server.ts', s), s).toBe(true);
			expect(checkFile('src/lib/server/auth.ts', s), s).toBe(false);
		}
		expect(checkFile('src/lib/server/other.ts', bad[0])).toBe(true);
	});

	it('does not flag unrelated db-like paths', () => {
		expect(checkFile('src/routes/x.ts', `import { x } from './db-utils.ts';`)).toBe(false);
	});

	it('applies the path allowlist to the same bad source', () => {
		const bad = `import { projects } from '#lib/server/db/schema.ts';`;
		expect(checkFile('src/lib/server/data/x.ts', bad)).toBe(false);
		expect(checkFile('src/routes/x/+page.server.ts', bad)).toBe(true);
	});

	it('walks every script file type', () => {
		for (const n of ['a.ts', 'a.js', 'a.mjs', 'a.mts', 'a.cjs', 'a.cts', 'a.svelte']) {
			expect(isScannable(n), n).toBe(true);
		}
		expect(isScannable('a.json')).toBe(false);
	});
});
