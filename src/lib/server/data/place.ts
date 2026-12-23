/** An idea's place in its column. The highest position is at the top. */
export type Placed = { id: string; position: number };

/** The idea to go right above (`before`) or right below (`after`). Neither means the top. */
export type Anchor = { before?: string; after?: string };

/** Room left between neighbours when a column is renumbered. */
const GAP = 1000;

/**
 * The positions to save so that `id` sits where `anchor` says in a column, given top to bottom.
 * Usually just its own; the whole column when there is no room left between two ideas.
 */
export function place(
	column: readonly Placed[],
	id: string,
	anchor: Anchor,
	now: number
): Map<string, number> {
	const others = column.filter((c) => c.id !== id);
	const indexOf = (other: string) => others.findIndex((c) => c.id === other);
	// An idea that is no longer in the column can't be placed beside, so that means the top too.
	const at = anchor.after
		? indexOf(anchor.after) + 1
		: anchor.before
			? Math.max(0, indexOf(anchor.before))
			: 0;
	const above = others[at - 1]?.position ?? Infinity;
	const below = others[at]?.position ?? -Infinity;

	let position = (above + below) / 2;
	if (above === Infinity) position = Math.max(now, below + 1);
	else if (below === -Infinity) position = above - GAP;
	if (position < above && position > below) return new Map([[id, position]]);

	const ids = others.map((c) => c.id);
	ids.splice(at, 0, id);
	return new Map(ids.map((each, i) => [each, now - i * GAP]));
}
