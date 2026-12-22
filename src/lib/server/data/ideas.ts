import { and, count, desc, eq, isNotNull, isNull, like, or, sql, type SQL } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { ideas } from '#lib/server/db/schema.ts';
import { isStage, type Stage } from '#lib/stages.ts';
import { ValidationError } from './errors.ts';
import { getProject } from './projects.ts';
import { cleanLink } from './link.ts';
import { charCount } from './validate.ts';

export type Idea = {
	id: string;
	title: string;
	body: string | null;
	/** The one thing to do next, or null when none is set. */
	nextStep: string | null;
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
const MAX_NEXT_STEP = 200;
export const MAX_QUERY = 200;

export type IdeaFilter = {
	projectId?: string;
	inbox?: boolean;
	stage?: Stage;
	q?: string;
	sort?: 'created' | 'updated' | 'shipped';
};

const columns = {
	id: ideas.id,
	title: ideas.title,
	body: ideas.body,
	nextStep: ideas.nextStep,
	link: ideas.link,
	stage: ideas.stage,
	projectId: ideas.projectId,
	shippedAt: ideas.shippedAt,
	createdAt: ideas.createdAt,
	updatedAt: ideas.updatedAt
};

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

function cleanNextStep(raw: string | null): string | null {
	if (raw === null) return null;
	if (typeof raw !== 'string') throw new ValidationError('nextStep', 'Next step must be text');
	const step = raw.trim();
	if (charCount(step) > MAX_NEXT_STEP) {
		throw new ValidationError('nextStep', `Next step must be at most ${MAX_NEXT_STEP} characters`);
	}
	return step === '' ? null : step;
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

export async function listIdeas(userId: string, filter: IdeaFilter = {}): Promise<Idea[]> {
	if (filter.inbox && filter.projectId !== undefined) {
		throw new ValidationError('filter', 'Pick either Inbox or a project.');
	}
	const conditions: SQL[] = [eq(ideas.userId, userId)];
	if (filter.projectId !== undefined) conditions.push(eq(ideas.projectId, filter.projectId));
	if (filter.inbox) conditions.push(isNull(ideas.projectId));
	if (filter.stage !== undefined) conditions.push(eq(ideas.stage, cleanStage(filter.stage)));
	const q = typeof filter.q === 'string' ? filter.q.trim().slice(0, MAX_QUERY) : '';
	if (q) {
		// MySQL's default LIKE escape character is a backslash.
		const pat = '%' + q.replace(/[\\%_]/g, (c) => '\\' + c) + '%';
		const match = or(like(ideas.title, pat), like(ideas.nextStep, pat), like(ideas.body, pat));
		if (match) conditions.push(match);
	}
	const sortColumn = {
		created: ideas.createdAt,
		updated: ideas.updatedAt,
		shipped: ideas.shippedAt
	}[filter.sort ?? 'created'];
	return db
		.select(columns)
		.from(ideas)
		.where(and(...conditions))
		.orderBy(desc(sortColumn), desc(ideas.id));
}

export async function getIdea(userId: string, id: string): Promise<Idea | null> {
	const [row] = await db
		.select(columns)
		.from(ideas)
		.where(and(eq(ideas.id, id), eq(ideas.userId, userId)))
		.limit(1);
	return row ?? null;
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
		nextStep?: string | null;
		link?: string | null;
		stage?: Stage;
		projectId?: string | null;
	}
): Promise<Idea | null> {
	const set: Partial<typeof ideas.$inferInsert> = {};
	if (changes.title !== undefined) set.title = cleanTitle(changes.title);
	if (changes.body !== undefined) set.body = cleanBody(changes.body);
	if (changes.nextStep !== undefined) set.nextStep = cleanNextStep(changes.nextStep);
	if (changes.link !== undefined) set.link = cleanLink(changes.link);
	if (changes.stage !== undefined) set.stage = cleanStage(changes.stage);
	if (changes.projectId !== undefined) {
		if (changes.projectId !== null && !(await getProject(userId, changes.projectId))) {
			return null;
		}
		set.projectId = changes.projectId;
	}
	if (Object.keys(set).length === 0) return getIdea(userId, id);
	const now = new Date();
	// The ship date is set on reaching Shipped, kept by later edits and cleared on leaving it.
	const shippedAt =
		set.stage === undefined
			? undefined
			: set.stage === 'shipped'
				? sql`coalesce(${ideas.shippedAt}, ${sql.param(now, ideas.shippedAt)})`
				: null;
	try {
		await db
			.update(ideas)
			.set({ ...set, shippedAt, updatedAt: now })
			.where(and(eq(ideas.id, id), eq(ideas.userId, userId)));
	} catch (e) {
		// The project vanished between the ownership check and the update.
		if (isForeignKeyError(e)) return null;
		throw e;
	}
	return getIdea(userId, id);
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
