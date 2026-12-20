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
