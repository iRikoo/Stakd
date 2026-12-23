import { and, asc, count, desc, eq, inArray, isNotNull, isNull, sql, type SQL } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { ideas, ideaTags, stageMoves, steps } from '#lib/server/db/schema.ts';
import type { Move } from '#lib/history.ts';
import type { Step } from '#lib/steps.ts';
import { isStage, type Stage } from '#lib/stages.ts';
import { ValidationError } from './errors.ts';
import { place, type Anchor } from './place.ts';
import { getProject } from './projects.ts';
import { cleanLink } from './link.ts';
import { cleanTags } from './tags.ts';
import { compareText, fold } from './text.ts';
import { charCount } from './validate.ts';

export type Idea = {
	id: string;
	title: string;
	body: string | null;
	steps: Step[];
	tags: string[];
	/** Where to see it: a repo, design or live site. Always http or https. */
	link: string | null;
	stage: Stage;
	projectId: string | null;
	/** When it reached Shipped; null in any other stage. */
	shippedAt: Date | null;
	createdAt: Date;
	updatedAt: Date;
};

const MAX_TITLE = 200;
const MAX_BODY = 20000;
export const MAX_QUERY = 200;

export type IdeaFilter = {
	projectId?: string;
	inbox?: boolean;
	stage?: Stage;
	tag?: string;
	q?: string;
	/** `priority` is the board's order: stage by stage, each from the top. */
	sort?: 'created' | 'updated' | 'shipped' | 'priority';
};

const columns = {
	id: ideas.id,
	title: ideas.title,
	body: ideas.body,
	link: ideas.link,
	stage: ideas.stage,
	projectId: ideas.projectId,
	shippedAt: ideas.shippedAt,
	createdAt: ideas.createdAt,
	updatedAt: ideas.updatedAt
};

type Row = Omit<Idea, 'steps' | 'tags'>;

/** In milliseconds, like the creation time that stands in until an idea is moved. */
const position = sql<number>`coalesce(${ideas.position}, unix_timestamp(${ideas.createdAt}) * 1000)`;

/** A column from top to bottom. */
const byPosition = [desc(position), desc(ideas.createdAt), desc(ideas.id)];

/** Adds each idea's steps and tags, with one query for each however many ideas there are. */
async function withDetails(rows: Row[]): Promise<Idea[]> {
	if (rows.length === 0) return [];
	const ids = rows.map((r) => r.id);
	const [stepRows, tagRows] = await Promise.all([
		db
			.select({ ideaId: steps.ideaId, id: steps.id, text: steps.text, done: steps.done })
			.from(steps)
			.where(inArray(steps.ideaId, ids))
			.orderBy(asc(steps.position), asc(steps.id)),
		db
			.select({ ideaId: ideaTags.ideaId, tag: ideaTags.tag })
			.from(ideaTags)
			.where(inArray(ideaTags.ideaId, ids))
	]);
	const byId = new Map<string, Idea>(rows.map((r) => [r.id, { ...r, steps: [], tags: [] }]));
	for (const { ideaId, ...step } of stepRows) byId.get(ideaId)?.steps.push(step);
	for (const { ideaId, tag } of tagRows) byId.get(ideaId)?.tags.push(tag);
	const list = [...byId.values()];
	for (const idea of list) idea.tags.sort(compareText);
	return list;
}

function cleanTitle(raw: string): string {
	const title = typeof raw === 'string' ? raw.trim() : '';
	if (!title) throw new ValidationError('title', 'Title is required');
	if (charCount(title) > MAX_TITLE) {
		throw new ValidationError('title', `Title must be at most ${MAX_TITLE} characters`);
	}
	return title;
}

function cleanBody(raw: string | null): string | null {
	if (raw === null) return null;
	if (typeof raw !== 'string') throw new ValidationError('body', 'Body must be text');
	if (charCount(raw) > MAX_BODY) {
		throw new ValidationError('body', `Body must be at most ${MAX_BODY} characters`);
	}
	return raw.trim() === '' ? null : raw;
}

// MySQL errno 1452: FK violation, e.g. the project was deleted mid-request.
function isForeignKeyError(e: unknown): boolean {
	let cur: unknown = e;
	while (cur && typeof cur === 'object') {
		if ((cur as { errno?: number }).errno === 1452) return true;
		cur = (cur as { cause?: unknown }).cause;
	}
	return false;
}

function cleanStage(raw: unknown): Stage {
	if (!isStage(raw)) throw new ValidationError('stage', 'Invalid stage');
	return raw;
}

/** Whether a search for `q` (already folded) finds the idea by its title, note, tags or steps. */
function matches(idea: Idea, q: string): boolean {
	if (!q) return false;
	return [idea.title, idea.body ?? '', ...idea.tags, ...idea.steps.map((s) => s.text)].some(
		(text) => fold(text).includes(q)
	);
}

/** Tags and search are matched here rather than in SQL, because the text is encrypted. */
export async function listIdeas(userId: string, filter: IdeaFilter = {}): Promise<Idea[]> {
	if (filter.inbox && filter.projectId !== undefined) {
		throw new ValidationError('filter', 'Pick either Inbox or a project.');
	}
	const conditions: SQL[] = [eq(ideas.userId, userId)];
	if (filter.projectId !== undefined) conditions.push(eq(ideas.projectId, filter.projectId));
	if (filter.inbox) conditions.push(isNull(ideas.projectId));
	if (filter.stage !== undefined) conditions.push(eq(ideas.stage, cleanStage(filter.stage)));
	const q = typeof filter.q === 'string' ? filter.q.trim().slice(0, MAX_QUERY) : '';
	const order = {
		created: [desc(ideas.createdAt), desc(ideas.id)],
		updated: [desc(ideas.updatedAt), desc(ideas.id)],
		shipped: [desc(ideas.shippedAt), desc(ideas.id)],
		priority: [asc(ideas.stage), ...byPosition]
	}[filter.sort ?? 'created'];
	const rows = await db
		.select(columns)
		.from(ideas)
		.where(and(...conditions))
		.orderBy(...order);
	const list = await withDetails(rows);
	const tag = filter.tag === undefined ? undefined : fold(filter.tag);
	return list.filter(
		(idea) =>
			(tag === undefined || idea.tags.some((t) => fold(t) === tag)) &&
			(!q || matches(idea, fold(q)))
	);
}

export async function getIdea(userId: string, id: string): Promise<Idea | null> {
	const rows = await db
		.select(columns)
		.from(ideas)
		.where(and(eq(ideas.id, id), eq(ideas.userId, userId)))
		.limit(1);
	return (await withDetails(rows))[0] ?? null;
}

export async function createIdea(
	userId: string,
	input: { title: string; body?: string | null; projectId?: string | null }
): Promise<Idea | null> {
	const title = cleanTitle(input.title);
	const body = input.body === undefined ? null : cleanBody(input.body);
	const projectId = input.projectId ?? null;
	if (projectId !== null && !(await getProject(userId, projectId))) return null;
	const id = crypto.randomUUID();
	const now = new Date();
	try {
		await db.insert(ideas).values({
			id,
			userId,
			title,
			body,
			projectId,
			stage: 'idea',
			createdAt: now,
			updatedAt: now
		});
	} catch (e) {
		// The project vanished between the ownership check and the insert.
		if (isForeignKeyError(e)) return null;
		throw e;
	}
	const created = await getIdea(userId, id);
	if (!created) throw new Error('Failed to create idea');
	return created;
}

export async function updateIdea(
	userId: string,
	id: string,
	changes: {
		title?: string;
		body?: string | null;
		link?: string | null;
		/** Comma separated; replaces the tags the idea has. */
		tags?: string;
		stage?: Stage;
		projectId?: string | null;
	}
): Promise<Idea | null> {
	const set: Partial<typeof ideas.$inferInsert> = {};
	if (changes.title !== undefined) set.title = cleanTitle(changes.title);
	if (changes.body !== undefined) set.body = cleanBody(changes.body);
	if (changes.link !== undefined) set.link = cleanLink(changes.link);
	if (changes.stage !== undefined) set.stage = cleanStage(changes.stage);
	if (changes.projectId !== undefined) {
		if (changes.projectId !== null && !(await getProject(userId, changes.projectId))) {
			return null;
		}
		set.projectId = changes.projectId;
	}
	const tags = changes.tags === undefined ? undefined : cleanTags(changes.tags);
	if (Object.keys(set).length === 0 && tags === undefined) return getIdea(userId, id);
	const now = new Date();
	// The ship date is set on reaching Shipped, kept by later edits and cleared on leaving it.
	const shippedAt =
		set.stage === undefined
			? undefined
			: set.stage === 'shipped'
				? sql`coalesce(${ideas.shippedAt}, ${sql.param(now, ideas.shippedAt)})`
				: null;
	try {
		await db.transaction(async (tx) => {
			if (set.stage !== undefined) {
				// Locked, so two moves at once are recorded one after the other.
				const [before] = await tx
					.select({ stage: ideas.stage })
					.from(ideas)
					.where(and(eq(ideas.id, id), eq(ideas.userId, userId)))
					.for('update');
				if (before && before.stage !== set.stage) {
					await tx.insert(stageMoves).values({
						id: crypto.randomUUID(),
						ideaId: id,
						fromStage: before.stage,
						toStage: set.stage,
						movedAt: now
					});
					set.position = now.getTime(); // the top of its new column
				}
			}
			const [result] = await tx
				.update(ideas)
				.set({ ...set, shippedAt, updatedAt: now })
				.where(and(eq(ideas.id, id), eq(ideas.userId, userId)));
			if (tags === undefined || result.affectedRows === 0) return;
			await tx.delete(ideaTags).where(eq(ideaTags.ideaId, id));
			if (tags.length > 0) {
				await tx
					.insert(ideaTags)
					.values(tags.map((tag) => ({ id: crypto.randomUUID(), ideaId: id, tag })));
			}
		});
	} catch (e) {
		// The project vanished between the ownership check and the update.
		if (isForeignKeyError(e)) return null;
		throw e;
	}
	return getIdea(userId, id);
}

/**
 * Puts an idea at a place in a stage's column, moving it to that stage if needed. Only its place
 * changing doesn't count as an edit. False when the idea isn't the user's.
 */
export async function placeIdea(
	userId: string,
	id: string,
	stage: Stage,
	anchor: Anchor
): Promise<boolean> {
	const idea = await getIdea(userId, id);
	if (!idea) return false;
	if (idea.stage !== stage && !(await updateIdea(userId, id, { stage }))) return false;
	return db.transaction(async (tx) => {
		// Locked, so two moves at once can't work from the same order.
		const column = await tx
			.select({ id: ideas.id, position: position.mapWith(Number) })
			.from(ideas)
			.where(and(eq(ideas.userId, userId), eq(ideas.stage, stage)))
			.orderBy(...byPosition)
			.for('update');
		if (!column.some((c) => c.id === id)) return false;
		for (const [each, to] of place(column, id, anchor, Date.now())) {
			await tx.update(ideas).set({ position: to }).where(eq(ideas.id, each));
		}
		return true;
	});
}

/** An idea's stage changes, oldest first. Empty when the idea isn't the user's. */
export async function listMoves(userId: string, ideaId: string): Promise<Move[]> {
	return db
		.select({ from: stageMoves.fromStage, to: stageMoves.toStage, at: stageMoves.movedAt })
		.from(stageMoves)
		.innerJoin(ideas, eq(ideas.id, stageMoves.ideaId))
		.where(and(eq(stageMoves.ideaId, ideaId), eq(ideas.userId, userId)))
		.orderBy(asc(stageMoves.movedAt), asc(stageMoves.id));
}

/** Every stage change of the user's ideas, oldest first, by idea id. Ideas that never moved are not listed. */
export async function listMovesByIdea(userId: string): Promise<Map<string, Move[]>> {
	const rows = await db
		.select({
			ideaId: stageMoves.ideaId,
			from: stageMoves.fromStage,
			to: stageMoves.toStage,
			at: stageMoves.movedAt
		})
		.from(stageMoves)
		.innerJoin(ideas, eq(ideas.id, stageMoves.ideaId))
		.where(eq(ideas.userId, userId))
		.orderBy(asc(stageMoves.movedAt), asc(stageMoves.id));
	const out = new Map<string, Move[]>();
	for (const { ideaId, ...move } of rows) {
		const list = out.get(ideaId);
		if (list) list.push(move);
		else out.set(ideaId, [move]);
	}
	return out;
}

export async function deleteIdea(userId: string, id: string): Promise<boolean> {
	const [result] = await db.delete(ideas).where(and(eq(ideas.id, id), eq(ideas.userId, userId)));
	return result.affectedRows > 0;
}

/** Idea counts per project for one user. Projects without ideas, and the Inbox, are not listed. */
export async function countIdeasByProject(userId: string): Promise<Record<string, number>> {
	const rows = await db
		.select({ projectId: ideas.projectId, n: count() })
		.from(ideas)
		.where(and(eq(ideas.userId, userId), isNotNull(ideas.projectId)))
		.groupBy(ideas.projectId);
	const out: Record<string, number> = {};
	for (const r of rows) if (r.projectId) out[r.projectId] = Number(r.n);
	return out;
}

/** Idea counts per stage for one user, Inbox included. Empty stages are not listed. */
export async function countIdeasByStage(userId: string): Promise<Partial<Record<Stage, number>>> {
	const rows = await db
		.select({ stage: ideas.stage, n: count() })
		.from(ideas)
		.where(eq(ideas.userId, userId))
		.groupBy(ideas.stage);
	return Object.fromEntries(rows.map((r) => [r.stage, Number(r.n)]));
}

/** Idea counts per project and stage for one user. Empty projects, empty stages and the Inbox are not listed. */
export async function countIdeasByProjectStage(
	userId: string
): Promise<Record<string, Partial<Record<Stage, number>>>> {
	const rows = await db
		.select({ projectId: ideas.projectId, stage: ideas.stage, n: count() })
		.from(ideas)
		.where(and(eq(ideas.userId, userId), isNotNull(ideas.projectId)))
		.groupBy(ideas.projectId, ideas.stage);
	const out: Record<string, Partial<Record<Stage, number>>> = {};
	for (const r of rows) {
		if (!r.projectId) continue;
		(out[r.projectId] ??= {})[r.stage] = Number(r.n);
	}
	return out;
}
