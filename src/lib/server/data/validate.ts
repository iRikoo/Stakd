/** Counts characters (code points), matching MySQL utf8mb4 varchar length rather than UTF-16 units. */
export function charCount(s: string): number {
	return [...s].length;
}
