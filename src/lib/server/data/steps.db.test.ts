import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { steps } from '#lib/server/db/schema.ts';
import { createTestUser, deleteTestUser } from '#lib/server/test/users.ts';
import {
	ValidationError,
	addStep,
	createIdea,
	deleteIdea,
	deleteStep,
	getIdea,
	listIdeas,
	updateStep
} from './index.ts';

let a: string;
let b: string;
let id: string;

beforeEach(async () => {
	a = (await createTestUser()).id;
	b = (await createTestUser()).id;
	id = (await createIdea(a, { title: 'Idea' }))!.id;
});

afterEach(async () => {
	await Promise.allSettled([deleteTestUser(a), deleteTestUser(b)]);
});

const list = async () => (await getIdea(a, id))!.steps;

describe('steps', () => {
	it('keeps the order they were added in', async () => {
		for (const text of ['one', '  two  ', 'three']) expect(await addStep(a, id, text)).toBe(true);
		expect((await list()).map((s) => s.text)).toEqual(['one', 'two', 'three']);
		await deleteStep(a, (await list())[1].id);
		await addStep(a, id, 'four');
		expect((await list()).map((s) => s.text)).toEqual(['one', 'three', 'four']);
	});

	it('gives steps added at the same moment their own places', async () => {
		await Promise.all(['a', 'b', 'c', 'd'].map((t) => addStep(a, id, t)));
		const rows = await db.select().from(steps).where(eq(steps.ideaId, id));
		expect(rows.map((r) => r.position).sort()).toEqual([1, 2, 3, 4]);
	});

	it('ticks, rewords and counts as a change to the idea', async () => {
		await addStep(a, id, 'one');
		const [step] = await list();
		const before = (await getIdea(a, id))!.updatedAt.getTime();
		await new Promise((r) => setTimeout(r, 20));
		expect(await updateStep(a, step.id, { done: true })).toBe(true);
		expect(await updateStep(a, step.id, { text: 'uno' })).toBe(true);
		expect(await list()).toEqual([{ id: step.id, text: 'uno', done: true }]);
		expect((await getIdea(a, id))!.updatedAt.getTime()).toBeGreaterThan(before);
	});

	it('refuses blank, long and too many steps', async () => {
		await expect(addStep(a, id, '  ')).rejects.toThrow(ValidationError);
		await expect(addStep(a, id, 'x'.repeat(201))).rejects.toThrow('at most 200');
		await db.insert(steps).values(
			Array.from({ length: 50 }, (_, i) => ({
				id: crypto.randomUUID(),
				ideaId: id,
				text: String(i),
				position: i + 1
			}))
		);
		await expect(addStep(a, id, 'one more')).rejects.toThrow('at most 50');
	});

	it('is private to the owner', async () => {
		await addStep(a, id, 'mine');
		const [step] = await list();
		expect(await addStep(b, id, 'hacked')).toBe(false);
		expect(await updateStep(b, step.id, { text: 'hacked', done: true })).toBe(false);
		expect(await deleteStep(b, step.id)).toBe(false);
		expect(await list()).toEqual([step]);
	});

	it('is searchable and goes away with the idea', async () => {
		await addStep(a, id, 'Order seeds');
		expect((await listIdeas(a, { q: 'seeds' })).map((i) => i.id)).toEqual([id]);
		await deleteIdea(a, id);
		expect(await db.select().from(steps).where(eq(steps.ideaId, id))).toEqual([]);
	});
});
