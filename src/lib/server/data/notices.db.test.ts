import { afterEach, beforeEach, expect, it } from 'vitest';
import { createTestUser, deleteTestUser } from '#lib/server/test/users.ts';
import {
	addStep,
	createIdea,
	dismissNotices,
	getIdea,
	listNotices,
	updateIdea,
	updateStep
} from './index.ts';

let a: string;
let b: string;
let id: string;

beforeEach(async () => {
	a = (await createTestUser()).id;
	b = (await createTestUser()).id;
	id = (await createIdea(a, { title: 'Idea' }))!.id;
	await updateIdea(a, id, { stage: 'building' });
});

afterEach(async () => {
	await Promise.allSettled([deleteTestUser(a), deleteTestUser(b)]);
});

const inDays = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);
const texts = async (user: string, now?: Date) => (await listNotices(user, now)).map((n) => n.text);

it('follows the steps of an idea', async () => {
	expect(await texts(a)).toEqual([]);
	expect(await texts(a, inDays(2))).toEqual(['No next step yet']);
	await addStep(a, id, 'one');
	await addStep(a, id, 'two');
	expect(await texts(a, inDays(2))).toEqual([]);
	for (const s of (await getIdea(a, id))!.steps) await updateStep(a, s.id, { done: true });
	expect(await texts(a)).toEqual(['Every step is done. Ready to ship it?']);
	expect(await texts(b)).toEqual([]);
});

it('dismisses only your own, without touching the idea', async () => {
	await addStep(a, id, 'one');
	await updateStep(a, (await getIdea(a, id))!.steps[0].id, { done: true });
	const before = (await getIdea(a, id))!.updatedAt;
	await new Promise((r) => setTimeout(r, 20));
	await dismissNotices(b, [id]);
	expect(await texts(a)).toHaveLength(1);
	await dismissNotices(a, []);
	expect(await texts(a)).toHaveLength(1);
	await dismissNotices(a, [id]);
	expect(await texts(a)).toEqual([]);
	expect((await getIdea(a, id))!.updatedAt).toEqual(before);
	expect(await texts(a, inDays(8))).toEqual(['Quiet for 8 days']);
});
