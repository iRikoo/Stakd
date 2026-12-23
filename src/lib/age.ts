export const DAY = 24 * 60 * 60 * 1000;

/** A short age for a card: "now", "5m", "3h", "2d", "4w", "6mo". */
export function ageLabel(from: Date, now: Date = new Date()): string {
	const mins = Math.floor((now.getTime() - from.getTime()) / 60000);
	if (mins < 1) return 'now';
	if (mins < 60) return `${mins}m`;
	const hours = Math.floor(mins / 60);
	if (hours < 24) return `${hours}h`;
	const days = Math.floor(hours / 24);
	if (days < 14) return `${days}d`;
	if (days < 60) return `${Math.floor(days / 7)}w`;
	return `${Math.floor(days / 30)}mo`;
}

/** A number of days in words: "1 day", "12 days", "3 weeks", "2 months". */
export function daysLabel(days: number): string {
	const [n, unit] =
		days < 14
			? [days, 'day']
			: days < 60
				? [Math.floor(days / 7), 'week']
				: [Math.floor(days / 30), 'month'];
	return `${n} ${unit}${n === 1 ? '' : 's'}`;
}

/** "Dec 22, 2026" in the given time zone, or the viewer's own when it is undefined. */
export function shortDate(date: Date, timeZone?: string): string {
	return date.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone
	});
}
