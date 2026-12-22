import { daysLabel } from '#lib/age.ts';

const DAY = 24 * 60 * 60 * 1000;

/** "Took 3 weeks", or "Same day" when it shipped within a day of being added. */
export function tookLabel(createdAt: Date, shippedAt: Date): string {
	const days = Math.floor((shippedAt.getTime() - createdAt.getTime()) / DAY);
	return days < 1 ? 'Same day' : `Took ${daysLabel(days)}`;
}

/** "Dec 22, 2026" in the given time zone, or the viewer's own when it is undefined. */
export function shipDate(date: Date, timeZone?: string): string {
	return date.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone
	});
}

/** Groups a newest-first list by the year it shipped, keeping the order. */
export function byYear<T extends { shippedAt: Date | null }>(
	ideas: readonly T[],
	timeZone?: string
): { year: string; items: T[] }[] {
	const groups: { year: string; items: T[] }[] = [];
	for (const idea of ideas) {
		const year = idea.shippedAt
			? idea.shippedAt.toLocaleDateString('en-US', { year: 'numeric', timeZone })
			: 'Earlier';
		const last = groups.at(-1);
		if (last?.year === year) last.items.push(idea);
		else groups.push({ year, items: [idea] });
	}
	return groups;
}
