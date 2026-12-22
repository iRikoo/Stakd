import type { Stage } from '#lib/stages.ts';

/** Stages where an idea is meant to be moving, so it should have a next step. */
const ACTIVE_STAGES: readonly Stage[] = ['exploring', 'planned', 'building'];

const DAY = 24 * 60 * 60 * 1000;
const QUIET_DAYS = 7;

export function isActive(stage: Stage): boolean {
	return ACTIVE_STAGES.includes(stage);
}

/** Active ideas nobody has touched for a week or more, longest first. */
export function quietIdeas<T extends { stage: Stage; updatedAt: Date }>(
	ideas: readonly T[],
	now: Date,
	limit = 3
): T[] {
	const cutoff = now.getTime() - QUIET_DAYS * DAY;
	return ideas
		.filter((i) => isActive(i.stage) && i.updatedAt.getTime() <= cutoff)
		.sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime())
		.slice(0, limit);
}

/** "Quiet for 12 days", "Quiet for 3 weeks", "Quiet for 2 months". */
export function quietLabel(since: Date, now: Date): string {
	const days = Math.floor((now.getTime() - since.getTime()) / DAY);
	const [n, unit] =
		days < 14
			? [days, 'day']
			: days < 60
				? [Math.floor(days / 7), 'week']
				: [Math.floor(days / 30), 'month'];
	return `Quiet for ${n} ${unit}${n === 1 ? '' : 's'}`;
}
