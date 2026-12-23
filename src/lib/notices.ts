import { DAY } from '#lib/age.ts';
import { QUIET_DAYS, isActive, quietLabel } from '#lib/quiet-ideas.ts';
import type { Stage } from '#lib/stages.ts';

/** What the reminders need to know about an idea. */
export type NoticeIdea = {
	id: string;
	title: string;
	stage: Stage;
	updatedAt: Date;
	dismissedAt: Date | null;
	stepCount: number;
	doneCount: number;
};

export type Notice = { id: string; title: string; stage: Stage; text: string; href: string };

/** Days an idea may sit in Building without steps before it is mentioned. */
const NO_STEP_DAYS = 1;

type Found = { rank: number; since: number; notice: Notice };

/** The most useful thing to say about one idea, or null. */
function noticeFor(idea: NoticeIdea, now: Date): Found | null {
	const { id, title, stage } = idea;
	const changed = idea.updatedAt.getTime();
	const building = stage === 'building';
	const page = `/app/ideas/${id}`;
	// `since` is when each one became true. Dismissing hides what was true by then, so an idea
	// comes back only when something new happens to it.
	const options = [
		{
			when: building && idea.stepCount > 0 && idea.doneCount === idea.stepCount,
			since: changed,
			text: 'Every step is done. Ready to ship it?',
			href: page
		},
		{
			when: isActive(stage),
			since: changed + QUIET_DAYS * DAY,
			text: quietLabel(idea.updatedAt, now),
			href: page
		},
		{
			when: building && idea.stepCount === 0,
			since: changed + NO_STEP_DAYS * DAY,
			text: 'No next step yet',
			href: `${page}#newStep`
		}
	];
	const dismissed = idea.dismissedAt?.getTime() ?? -Infinity;
	const rank = options.findIndex((o) => o.when && o.since <= now.getTime() && o.since > dismissed);
	if (rank === -1) return null;
	const { since, text, href } = options[rank];
	return { rank, since, notice: { id, title, stage, text, href } };
}

/** At most one reminder per idea: ready to ship first, then quiet, then without a step. */
export function notices(ideas: readonly NoticeIdea[], now: Date): Notice[] {
	return ideas
		.flatMap((idea) => noticeFor(idea, now) ?? [])
		.sort((a, b) => a.rank - b.rank || a.since - b.since)
		.map((f) => f.notice);
}
