import { and, count, eq, max } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { ideas, steps } from '#lib/server/db/schema.ts';
import { ValidationError } from './errors.ts';
import { charCount } from './validate.ts';

const MAX_STEP = 200;
const MAX_STEPS = 50;

function cleanStep(raw: string): string {
	const text = typeof raw === 'string' ? raw.trim() : '';
	if (!text) throw new ValidationError('step', 'Enter a step.');
	if (charCount(text) > MAX_STEP) {
		throw new ValidationError('step', `A step must be at most ${MAX_STEP} characters`);
	}
	return text;
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Marks the idea as changed. Also locks its row, so two adds can't take the same place. */
async function touchIdea(tx: Tx, userId: string, ideaId: string): Promise<boolean> {
	const [result] = await tx
		.update(ideas)
		.set({ updatedAt: new Date() })
		.where(and(eq(ideas.id, ideaId), eq(ideas.userId, userId)));
	return result.affectedRows > 0;
}

/** The idea a step belongs to, or null when the step isn't the user's. */
async function ideaOf(tx: Tx, userId: string, stepId: string): Promise<string | null> {
	const [row] = await tx
		.select({ ideaId: steps.ideaId })
		.from(steps)
		.innerJoin(ideas, eq(ideas.id, steps.ideaId))
		.where(and(eq(steps.id, stepId), eq(ideas.userId, userId)))
		.limit(1);
	return row?.ideaId ?? null;
}

/** Adds a step to the end of an idea's list. False when the idea isn't the user's. */
export async function addStep(userId: string, ideaId: string, raw: string): Promise<boolean> {
	const text = cleanStep(raw);
	return db.transaction(async (tx) => {
		if (!(await touchIdea(tx, userId, ideaId))) return false;
		const [{ n, last }] = await tx
			.select({ n: count(), last: max(steps.position) })
			.from(steps)
			.where(eq(steps.ideaId, ideaId));
		if (n >= MAX_STEPS) {
			throw new ValidationError('step', `An idea can have at most ${MAX_STEPS} steps`);
		}
		await tx
			.insert(steps)
			.values({ id: crypto.randomUUID(), ideaId, text, position: (last ?? 0) + 1 });
		return true;
	});
}

/** Rewords a step or ticks it on or off. False when the step isn't the user's. */
export async function updateStep(
	userId: string,
	stepId: string,
	changes: { text?: string; done?: boolean }
): Promise<boolean> {
	const set = {
		text: changes.text === undefined ? undefined : cleanStep(changes.text),
		done: changes.done
	};
	return db.transaction(async (tx) => {
		const ideaId = await ideaOf(tx, userId, stepId);
		if (!ideaId || !(await touchIdea(tx, userId, ideaId))) return false;
		if (set.text !== undefined || set.done !== undefined) {
			await tx.update(steps).set(set).where(eq(steps.id, stepId));
		}
		return true;
	});
}

export async function deleteStep(userId: string, stepId: string): Promise<boolean> {
	return db.transaction(async (tx) => {
		const ideaId = await ideaOf(tx, userId, stepId);
		if (!ideaId || !(await touchIdea(tx, userId, ideaId))) return false;
		await tx.delete(steps).where(eq(steps.id, stepId));
		return true;
	});
}
