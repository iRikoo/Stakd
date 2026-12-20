import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ALLOWED = ['src/lib/server/data/', 'src/lib/server/db/', 'src/lib/server/test/'];

// `from '…'` (import/export), dynamic `import('…')`, and side-effect `import '…'`.
const specifierRe = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"])([^'"\n]+)\1/g;
const schemaRe = /^(?:[#$]lib\/server\/db\/schema|(?:\.{1,2}\/)+(?:[^'"\n]*\/)?db\/schema)(?:\/[^'"\n]*)?$/;

/** True when the source references the db schema module in any import form. */
export function importsSchema(source: string): boolean {
	for (const m of source.matchAll(specifierRe)) {
		if (schemaRe.test(m[2].replace(/\.(?:ts|js)$/, ''))) return true;
	}
	return false;
}

function walk(dir: string, out: string[]): void {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name);
		if (e.isDirectory()) walk(p, out);
		else if (/\.(ts|svelte)$/.test(e.name)) out.push(p);
	}
}

/** Files under src/ outside the allowed folders that reference the schema. */
export function findViolations(root: string): string[] {
	const files: string[] = [];
	walk(join(root, 'src'), files);
	return files
		.map((f) => relative(root, f).split(sep).join('/'))
		.filter((f) => !ALLOWED.some((a) => f.startsWith(a)))
		.filter((f) => importsSchema(readFileSync(join(root, f), 'utf8')));
}
