import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ALLOWED = ['src/lib/server/data/', 'src/lib/server/db/', 'src/lib/server/test/'];
// The one file outside the allowed folders that may use the db client (Better Auth adapter).
const DB_CLIENT_ALLOWED = ['src/lib/server/auth.ts'];

// `from '…'` (import/export), dynamic `import('…')`, and side-effect `import '…'`.
const specifierRe = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"`])([^'"`\n]+)\1/g;
const clientRe = /^(?:[#$]lib\/server\/db|(?:\.{1,2}\/)+(?:[^'"`\n]*\/)?db)(?:\/index)?$/;
const schemaRe =
	/^(?:[#$]lib\/server\/db\/schema|(?:\.{1,2}\/)+(?:[^'"`\n]*\/)?db\/schema)(?:\/[^'"`\n]*)?$/;

function specifiers(source: string): string[] {
	return [...source.matchAll(specifierRe)].map((m) => m[2].replace(/\.(?:ts|js)$/, ''));
}

/** True when the source references the db schema module in any import form. */
export function importsSchema(source: string): boolean {
	return specifiers(source).some((sp) => schemaRe.test(sp));
}

/** True when the source imports the db client module (which exposes db.query.*). */
export function importsDbClient(source: string): boolean {
	return specifiers(source).some((sp) => clientRe.test(sp));
}

/** Per-file check: repo-relative posix path + source -> is it a violation? */
export function checkFile(path: string, source: string): boolean {
	if (ALLOWED.some((a) => path.startsWith(a))) return false;
	if (importsSchema(source)) return true;
	return !DB_CLIENT_ALLOWED.includes(path) && importsDbClient(source);
}

export function isScannable(name: string): boolean {
	return /\.(m?[jt]s|c[jt]s|svelte)$/.test(name);
}

function walk(dir: string, out: string[]): void {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name);
		if (e.isDirectory()) walk(p, out);
		else if (isScannable(e.name)) out.push(p);
	}
}

/** Files under src/ that reference the schema or db client outside the allowed places. */
export function findViolations(root: string): string[] {
	const files: string[] = [];
	walk(join(root, 'src'), files);
	return files
		.map((f) => relative(root, f).split(sep).join('/'))
		.filter((f) => checkFile(f, readFileSync(join(root, f), 'utf8')));
}
