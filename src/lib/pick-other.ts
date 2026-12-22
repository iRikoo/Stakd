/** A random item, different from the current one whenever there is a choice. */
export function pickOther<T extends { id: string }>(
	items: readonly T[],
	currentId: string | null,
	random: () => number = Math.random
): T | null {
	const others = items.filter((i) => i.id !== currentId);
	const pool = others.length > 0 ? others : items;
	return pool[Math.floor(random() * pool.length)] ?? null;
}
