/** Returns `value` only if it is a same-origin absolute path, else `fallback`. */
export function safeRedirect(value: string | null | undefined, fallback = '/app'): string {
	if (!value || value[0] !== '/') return fallback;
	if (value[1] === '/') return fallback;
	// Control chars (tab/CR/LF are stripped by URL parsers) and backslashes can smuggle `//host`.
	if (/[\x00-\x1f\x7f\\]/.test(value)) return fallback;
	return value;
}
