/** Refuses to let integration tests run against anything but the local Docker MySQL. */
export function assertLocalTestDb(url: string): void {
	let parsed: URL;
	try {
		parsed = new URL(url);
	} catch {
		throw new Error('Refusing to run DB tests: DATABASE_URL is missing or not a valid URL');
	}
	const hostOk = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
	if (!hostOk || parsed.port !== '3307') {
		throw new Error(
			`Refusing to run DB tests: host must be localhost or 127.0.0.1 and port 3307 (got ${parsed.hostname}:${parsed.port || '(default)'})`
		);
	}
}
