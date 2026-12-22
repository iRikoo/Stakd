import { daysLabel } from '#lib/age.ts';
import type { Stage } from '#lib/stages.ts';

export type Move = { from: Stage; to: Stage; at: Date };

/** One stage an idea has been in. `at` is null when it moved before moves were recorded. */
export type HistoryEntry = { stage: Stage; at: Date | null; stayed: string | null };

const DAY = 24 * 60 * 60 * 1000;

function stayedLabel(from: Date, to: Date): string {
	const days = Math.floor((to.getTime() - from.getTime()) / DAY);
	return days < 1 ? 'less than a day' : daysLabel(days);
}

/** Every stage an idea has been through, oldest first, with how long it stayed in each. */
export function ideaHistory(
	idea: { stage: Stage; createdAt: Date; shippedAt: Date | null },
	moves: readonly Move[],
	now: Date
): HistoryEntry[] {
	const visits: { stage: Stage; at: Date | null }[] = [{ stage: 'idea', at: idea.createdAt }];
	// Ideas older than this feature may already have left Idea by the first recorded move.
	const start = moves[0]?.from ?? idea.stage;
	if (start !== 'idea') {
		visits.push({ stage: start, at: moves.length === 0 ? idea.shippedAt : null });
	}
	for (const m of moves) visits.push({ stage: m.to, at: m.at });
	return visits.map(({ stage, at }, i) => {
		const last = i === visits.length - 1;
		// Shipped is the finish line, so time spent there means nothing.
		const end = last ? (stage === 'shipped' ? null : now) : visits[i + 1].at;
		return { stage, at, stayed: at && end ? stayedLabel(at, end) : null };
	});
}
