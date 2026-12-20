import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ALLOWED = ['src/lib/server/data/', 'src/lib/server/db/', 'src/lib/server/test/'];

const importRe = /import\s+(?:type\s+)?([^;]*?)\s+from\s+['"]([^'"]+)['"]/g;
const schemaPathRe = /db\/schema(?:\.ts)?$/;
const aliasRe = /^#lib\/server\/db\/schema/;

/** True when the source imports the projects/ideas tables from the db schema. */
export function importsTables(source: string): boolean {
	for (const m of source.matchAll(importRe)) {
		const [, names, path] = m;
		if (aliasRe.test(path)) return true;
		if (schemaPathRe.test(path) && /\b(projects|ideas)\b/.test(names)) return true;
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

/** Files under src/ outside the allowed folders that import the tables directly. */
export function findViolations(root: string): string[] {
	const files: string[] = [];
	walk(join(root, 'src'), files);
	return files
		.map((f) => relative(root, f).split(sep).join('/'))
		.filter((f) => !ALLOWED.some((a) => f.startsWith(a)))
		.filter((f) => importsTables(readFileSync(join(root, f), 'utf8')));
}
