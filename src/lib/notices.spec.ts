import { describe, expect, it } from 'vitest';
import { notices, type NoticeIdea } from './notices.ts';

const now = new Date('2026-12-22T12:00:00Z');
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
const idea = (id: string, days: number, more: Partial<NoticeIdea> = {}): NoticeIdea => ({
	id,
	title: id,
	stage: 'building',
	updatedAt: daysAgo(days),
	dismissedAt: null,
	stepCount: 2,
	doneCount: 1,
	...more
});
const texts = (...list: NoticeIdea[]) => notices(list, now).map((n) => `${n.id}: ${n.text}`);

describe('notices', () => {
	it('puts ready ideas first, then the quietest, then those without a step', () => {
		expect(
			texts(
				idea('stuck', 2, { stepCount: 0, doneCount: 0 }),
				idea('quiet', 7),
				idea('older', 21, { stage: 'planned' }),
				idea('ready', 0, { doneCount: 2 })
			)
		).toEqual([
			'ready: Every step is done. Ready to ship it?',
			'older: Quiet for 3 weeks',
			'quiet: Quiet for 7 days',
			'stuck: No next step yet'
		]);
	});

	it('stays silent about fresh, new, shipped and parked ideas', () => {
		const none = { stepCount: 0, doneCount: 0 };
		expect(
			texts(
				idea('moving', 1),
				idea('just moved', 0.5, none),
				idea('planned', 3, { stage: 'planned', ...none }),
				idea('new', 60, { stage: 'idea' }),
				idea('shipped', 60, { stage: 'shipped', doneCount: 2 }),
				idea('parked', 60, { stage: 'parked' })
			)
		).toEqual([]);
	});

	it('mentions an idea once', () => {
		expect(texts(idea('a', 30, { stepCount: 0, doneCount: 0 }))).toEqual(['a: Quiet for 4 weeks']);
	});

	it('hides a dismissed one until something new happens', () => {
		const none = { stepCount: 0, doneCount: 0 };
		expect(texts(idea('a', 20, { dismissedAt: daysAgo(3) }))).toEqual([]);
		// Changed after the dismissal, and quiet again.
		expect(texts(idea('a', 8, { dismissedAt: daysAgo(9) }))).toEqual(['a: Quiet for 8 days']);
		// "No next step" was dismissed early on; going quiet is news.
		expect(texts(idea('a', 8, { ...none, dismissedAt: daysAgo(6) }))).toEqual([
			'a: Quiet for 8 days'
		]);
		// Dismissing "quiet" doesn't bring up the lesser reminder.
		expect(texts(idea('a', 8, { ...none, dismissedAt: daysAgo(0) }))).toEqual([]);
	});
});
