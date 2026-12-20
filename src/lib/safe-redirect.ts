/** Returns `value` only if it is a same-origin absolute path, else `fallback`. */
export function safeRedirect(value: string | null | undefined, fallback = '/app'): string {
	if (!value || value[0] !== '/') return fallback;
	if (value[1] === '/' || value[1] === '\\') return fallback;
	return value;
}
