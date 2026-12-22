import { and, count, eq, inArray, sum } from 'drizzle-orm';
import { notices, type Notice } from '#lib/notices.ts';
import { ACTIVE_STAGES } from '#lib/quiet-ideas.ts';
import { db } from '#lib/server/db/index.ts';
import { ideas, steps } from '#lib/server/db/schema.ts';

/** The user's reminders, worked out from their ideas as they are now. */
export async function listNotices(userId: string, now: Date = new Date()): Promise<Notice[]> {
	const rows = await db
		.select({
			id: ideas.id,
			title: ideas.title,
			stage: ideas.stage,
			updatedAt: ideas.updatedAt,
			dismissedAt: ideas.noticesDismissedAt,
			stepCount: count(steps.id),
			doneCount: sum(steps.done).mapWith(Number)
		})
		.from(ideas)
		.leftJoin(steps, eq(steps.ideaId, ideas.id))
		.where(and(eq(ideas.userId, userId), inArray(ideas.stage, [...ACTIVE_STAGES])))
		.groupBy(ideas.id);
	return notices(
		rows.map((r) => ({ ...r, doneCount: r.doneCount ?? 0 })),
		now
	);
}

/** Hides the current reminders of these ideas. Doesn't count as a change to them. */
export async function dismissNotices(userId: string, ids: string[]): Promise<void> {
	if (ids.length === 0) return;
	await db
		.update(ideas)
		.set({ noticesDismissedAt: new Date() })
		.where(and(eq(ideas.userId, userId), inArray(ideas.id, ids)));
}
