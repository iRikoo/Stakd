import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { ideas } from '#lib/server/db/schema.ts';
import { STAGES } from '#lib/stages.ts';
import { createTestUser, deleteTestUser } from '#lib/server/test/users.ts';
import {
	ValidationError,
	createIdea,
	countIdeasByProject,
	countIdeasByProjectStage,
	countIdeasByStage,
	createProject,
	deleteIdea,
	deleteProject,
	getIdea,
	listIdeas,
	listMoves,
	listMovesByIdea,
	listTags,
	placeIdea,
	updateIdea
} from './index.ts';

let a: string;
let b: string;

beforeEach(async () => {
	a = (await createTestUser()).id;
	b = (await createTestUser()).id;
});

afterEach(async () => {
	await Promise.allSettled([deleteTestUser(a), deleteTestUser(b)]);
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function countIdeas(userId: string): Promise<number> {
	return (await db.select({ id: ideas.id }).from(ideas).where(eq(ideas.userId, userId))).length;
}

describe('ideas data module', () => {
	it('owner lifecycle', async () => {
		const idea = (await createIdea(a, { title: 'First' }))!;
		expect(idea.stage).toBe('idea');
		expect(idea.projectId).toBeNull();
		expect(idea.body).toBeNull();
		expect(await getIdea(a, idea.id)).toEqual(idea);

		await sleep(20);
		const withBody = (await updateIdea(a, idea.id, { body: 'Some body' }))!;
		expect(withBody.body).toBe('Some body');
		expect(withBody.updatedAt.getTime()).toBeGreaterThan(idea.updatedAt.getTime());
		expect(withBody.createdAt).toEqual(idea.createdAt);

		let prev = withBody.updatedAt.getTime();
		for (const stage of STAGES) {
			await sleep(20);
			const next = (await updateIdea(a, idea.id, { stage }))!;
			expect(next.stage).toBe(stage);
			expect(next.updatedAt.getTime()).toBeGreaterThanOrEqual(prev);
			prev = next.updatedAt.getTime();
		}
		expect(prev).toBeGreaterThan(idea.updatedAt.getTime());

		expect(await deleteIdea(a, idea.id)).toBe(true);
		expect(await getIdea(a, idea.id)).toBeNull();
		expect(await deleteIdea(a, idea.id)).toBe(false);
	});

	it('update with no changes returns the current idea', async () => {
		const idea = (await createIdea(a, { title: 'Same' }))!;
		expect(await updateIdea(a, idea.id, {})).toEqual(idea);
		expect(await updateIdea(b, idea.id, {})).toBeNull();
		expect(await updateIdea(a, crypto.randomUUID(), {})).toBeNull();
	});

	it('tags are replaced, shared, filtered and private', async () => {
		const one = (await createIdea(a, { title: 'One' }))!;
		const two = (await createIdea(a, { title: 'Two' }))!;
		const other = (await createIdea(b, { title: 'Other' }))!;
		expect((await updateIdea(a, one.id, { tags: 'Web, game' }))!.tags).toEqual(['game', 'web']);
		await updateIdea(a, two.id, { tags: 'web' });
		await updateIdea(b, other.id, { tags: 'secret' });
		expect(await listTags(a)).toEqual(['game', 'web']);
		expect((await listIdeas(a, { tag: 'game' })).map((i) => i.id)).toEqual([one.id]);
		expect(await listIdeas(a, { tag: 'secret' })).toEqual([]);
		expect((await listIdeas(a, { q: 'gam' })).map((i) => i.id)).toEqual([one.id]);

		expect(await updateIdea(b, one.id, { tags: 'stolen' })).toBeNull();
		expect((await updateIdea(a, one.id, { title: 'Uno' }))!.tags).toEqual(['game', 'web']);
		expect((await updateIdea(a, one.id, { tags: '' }))!.tags).toEqual([]);
		expect(await listTags(a)).toEqual(['web']);
		// MySQL compares these as equal, so they must not clash.
		expect((await updateIdea(a, one.id, { tags: 'cafe, café' }))!.tags).toHaveLength(1);
	});

	it('ship date is set once, kept by edits and cleared on leaving Shipped', async () => {
		const idea = (await createIdea(a, { title: 'T' }))!;
		expect(idea.shippedAt).toBeNull();
		const before = Date.now();
		const shipped = (await updateIdea(a, idea.id, { stage: 'shipped' }))!;
		expect(shipped.shippedAt).toEqual(shipped.updatedAt);
		expect(Math.abs(shipped.shippedAt!.getTime() - before)).toBeLessThan(5000);
		await sleep(20);
		const edited = (await updateIdea(a, idea.id, { title: 'T2', stage: 'shipped' }))!;
		expect(edited.shippedAt).toEqual(shipped.shippedAt);
		expect((await updateIdea(a, idea.id, { title: 'T3' }))!.shippedAt).toEqual(shipped.shippedAt);
		expect((await updateIdea(a, idea.id, { stage: 'building' }))!.shippedAt).toBeNull();
	});

	it('records real stage moves only, and keeps them private', async () => {
		const idea = (await createIdea(a, { title: 'T' }))!;
		expect(await listMoves(a, idea.id)).toEqual([]);
		await updateIdea(a, idea.id, { stage: 'idea', title: 'Same stage' });
		await updateIdea(a, idea.id, { stage: 'building' });
		await sleep(20);
		await updateIdea(a, idea.id, { title: 'No stage' });
		const shipped = (await updateIdea(a, idea.id, { stage: 'shipped' }))!;
		expect(await updateIdea(b, idea.id, { stage: 'parked' })).toBeNull();
		const moves = await listMoves(a, idea.id);
		expect(moves.map((m) => [m.from, m.to])).toEqual([
			['idea', 'building'],
			['building', 'shipped']
		]);
		expect(moves[1].at).toEqual(shipped.shippedAt);
		expect(await listMoves(b, idea.id)).toEqual([]);
		expect(await listMovesByIdea(a)).toEqual(new Map([[idea.id, moves]]));
		expect(await listMovesByIdea(b)).toEqual(new Map());
	});

	it('records moves made at the same moment as one chain', async () => {
		const idea = (await createIdea(a, { title: 'T' }))!;
		await Promise.all([
			updateIdea(a, idea.id, { stage: 'planned' }),
			updateIdea(a, idea.id, { stage: 'building' })
		]);
		const moves = await listMoves(a, idea.id);
		expect(moves).toHaveLength(2);
		expect(new Set(moves.map((m) => m.from)).has('idea')).toBe(true);
		expect(new Set(moves.map((m) => m.from)).size).toBe(2);
	});

	it('lists shipped ideas by ship date, newest first', async () => {
		const first = (await createIdea(a, { title: 'First' }))!;
		await sleep(20);
		const second = (await createIdea(a, { title: 'Second' }))!;
		await updateIdea(a, second.id, { stage: 'shipped' });
		await sleep(20);
		await updateIdea(a, first.id, { stage: 'shipped' });
		await createIdea(a, { title: 'Not shipped' });
		const list = await listIdeas(a, { stage: 'shipped', sort: 'shipped' });
		expect(list.map((i) => i.title)).toEqual(['First', 'Second']);
	});

	it('assigns and unassigns projects', async () => {
		const p = await createProject(a, { name: 'P' });
		const idea = (await createIdea(a, { title: 'In P', projectId: p.id }))!;
		expect(idea.projectId).toBe(p.id);
		const inbox = (await updateIdea(a, idea.id, { projectId: null }))!;
		expect(inbox.projectId).toBeNull();
		expect((await updateIdea(a, idea.id, { projectId: p.id }))!.projectId).toBe(p.id);
		expect((await listIdeas(a, { inbox: true })).map((i) => i.id)).toEqual([]);
	});

	it('blank body is stored as null', async () => {
		const idea = (await createIdea(a, { title: 'T', body: '   \n ' }))!;
		expect(idea.body).toBeNull();
		const withBody = (await updateIdea(a, idea.id, { body: '  keep  ' }))!;
		expect(withBody.body).toBe('  keep  ');
		expect((await updateIdea(a, idea.id, { body: '  ' }))!.body).toBeNull();
		expect((await updateIdea(a, idea.id, { body: 'x' }))!.body).toBe('x');
		expect((await updateIdea(a, idea.id, { body: null }))!.body).toBeNull();
	});

	it('filters', async () => {
		const p1 = await createProject(a, { name: 'P1' });
		await new Promise((r) => setTimeout(r, 5));
		const p2 = await createProject(a, { name: 'P2' });
		const i1 = (await createIdea(a, { title: 'p1 first', projectId: p1.id }))!;
		await sleep(5);
		const i2 = (await createIdea(a, { title: 'inbox first' }))!;
		await sleep(5);
		const i3 = (await createIdea(a, { title: 'p1 second', projectId: p1.id }))!;
		await sleep(5);
		const i4 = (await createIdea(a, { title: 'p2', projectId: p2.id }))!;
		await sleep(5);
		const i5 = (await createIdea(a, { title: 'inbox second' }))!;
		await updateIdea(a, i3.id, { stage: 'parked' });
		await updateIdea(a, i5.id, { stage: 'parked' });

		const ids = (list: { id: string }[]) => list.map((i) => i.id);
		expect(ids(await listIdeas(a))).toEqual([i5.id, i4.id, i3.id, i2.id, i1.id]);
		expect(ids(await listIdeas(a, { projectId: p1.id }))).toEqual([i3.id, i1.id]);
		expect(ids(await listIdeas(a, { inbox: true }))).toEqual([i5.id, i2.id]);
		expect(ids(await listIdeas(a, { stage: 'parked' }))).toEqual([i5.id, i3.id]);
		expect(ids(await listIdeas(a, { projectId: p1.id, stage: 'parked' }))).toEqual([i3.id]);
		expect(ids(await listIdeas(a, { inbox: true, stage: 'parked' }))).toEqual([i5.id]);
	});

	it('list with foreign projectId', async () => {
		const bp = await createProject(b, { name: 'B project' });
		await createIdea(b, { title: 'B idea', projectId: bp.id });
		await createIdea(a, { title: 'A idea' });
		expect(await listIdeas(a, { projectId: bp.id })).toEqual([]);
	});

	it('other user cannot see or change', async () => {
		const idea = (await createIdea(a, { title: 'Mine', body: 'secret' }))!;
		expect(await getIdea(b, idea.id)).toBeNull();
		expect(await updateIdea(b, idea.id, { title: 'Stolen' })).toBeNull();
		expect(await deleteIdea(b, idea.id)).toBe(false);
		expect(await listIdeas(b)).toEqual([]);
		expect(await getIdea(a, idea.id)).toEqual(idea);
	});

	it('cross-user project assignment', async () => {
		const bp = await createProject(b, { name: 'B project' });
		expect(await createIdea(a, { title: 'Sneaky', projectId: bp.id })).toBeNull();
		expect(await countIdeas(a)).toBe(0);

		const idea = (await createIdea(a, { title: 'Mine' }))!;
		expect(await updateIdea(a, idea.id, { title: 'Changed', projectId: bp.id })).toBeNull();
		expect(await getIdea(a, idea.id)).toEqual(idea);
		expect(await listIdeas(b)).toEqual([]);
	});

	it('delete project moves ideas to inbox', async () => {
		const p1 = await createProject(a, { name: 'P1' });
		await new Promise((r) => setTimeout(r, 5));
		const bp = await createProject(b, { name: 'BP' });
		const a1 = (await createIdea(a, { title: 'a1', projectId: p1.id }))!;
		const a2 = (await createIdea(a, { title: 'a2', projectId: p1.id }))!;
		const b1 = (await createIdea(b, { title: 'b1', projectId: bp.id }))!;

		expect(await deleteProject(a, p1.id)).toBe(true);
		expect((await getIdea(a, a1.id))?.projectId).toBeNull();
		expect((await getIdea(a, a2.id))?.projectId).toBeNull();
		expect((await listIdeas(a, { inbox: true })).map((i) => i.id).sort()).toEqual(
			[a1.id, a2.id].sort()
		);
		expect(await getIdea(b, b1.id)).toEqual(b1);
		expect(await deleteProject(b, bp.id)).toBe(true);
	});

	it('validation', async () => {
		const idea = (await createIdea(a, { title: 'Valid' }))!;
		const before = await countIdeas(a);

		for (const title of ['', '   ', 'x'.repeat(201)]) {
			await expect(createIdea(a, { title })).rejects.toMatchObject({
				name: 'ValidationError',
				field: 'title'
			});
			await expect(updateIdea(a, idea.id, { title })).rejects.toBeInstanceOf(ValidationError);
		}
		const longBody = 'x'.repeat(20001);
		await expect(createIdea(a, { title: 'T', body: longBody })).rejects.toMatchObject({
			field: 'body'
		});
		await expect(updateIdea(a, idea.id, { body: longBody })).rejects.toMatchObject({
			field: 'body'
		});
		await expect(updateIdea(a, idea.id, { stage: 'done' as never })).rejects.toMatchObject({
			name: 'ValidationError',
			field: 'stage'
		});

		expect(await countIdeas(a)).toBe(before);
		expect(await getIdea(a, idea.id)).toEqual(idea);

		expect((await createIdea(a, { title: '  Trim me  ' }))!.title).toBe('Trim me');
		expect((await createIdea(a, { title: 'x'.repeat(200) }))!.title).toHaveLength(200);
		expect((await createIdea(a, { title: 'T', body: 'x'.repeat(20000) }))!.body).toHaveLength(
			20000
		);
	});

	it('counts characters, not UTF-16 units', async () => {
		const emoji = '\u{1F600}';
		const ok = (await createIdea(a, { title: emoji.repeat(200) }))!;
		expect((await getIdea(a, ok.id))?.title).toBe(emoji.repeat(200));
		await expect(createIdea(a, { title: emoji.repeat(201) })).rejects.toBeInstanceOf(
			ValidationError
		);
	});

	it('rows have no user_id', async () => {
		const idea = (await createIdea(a, { title: 'I' }))!;
		const keys = [
			'body',
			'createdAt',
			'id',
			'link',
			'projectId',
			'shippedAt',
			'stage',
			'steps',
			'tags',
			'title',
			'updatedAt'
		];
		for (const row of [idea, await getIdea(a, idea.id), (await listIdeas(a))[0]]) {
			expect(Object.keys(row!).sort()).toEqual(keys);
		}
		expect(Object.keys((await updateIdea(a, idea.id, { title: 'J' }))!).sort()).toEqual(keys);
	});

	it('stores a 20,000-emoji body intact', async () => {
		const body = '\u{1F600}'.repeat(20000);
		const idea = (await createIdea(a, { title: 'Emoji body', body }))!;
		expect((await getIdea(a, idea.id))?.body).toBe(body);
	});

	it('ignores a smuggled stage on create', async () => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const idea = (await createIdea(a, { title: 'T', stage: 'shipped' } as any))!;
		expect(idea.stage).toBe('idea');
	});

	it('rejects an invalid stage filter', async () => {
		await expect(listIdeas(a, { stage: 'done' as never })).rejects.toMatchObject({
			name: 'ValidationError',
			field: 'stage'
		});
	});

	it('DB timestamp defaults keep milliseconds', async () => {
		const ids = [0, 1, 2, 3, 4, 5].map(() => crypto.randomUUID());
		for (const id of ids) {
			await db.insert(ideas).values({ id, userId: a, title: 'raw' });
			await sleep(3);
		}
		const rows = await db.select().from(ideas).where(eq(ideas.userId, a));
		expect(rows.some((r) => r.createdAt.getTime() % 1000 !== 0)).toBe(true);
		const p1 = await createProject(a, { name: 'P1' });
		await new Promise((r) => setTimeout(r, 5));
		const p2 = await createProject(a, { name: 'P2' });
		expect(p1.createdAt.getTime()).not.toBe(p2.createdAt.getTime());
	});
});

describe('countIdeasByProject', () => {
	it("counts only the caller's ideas per project", async () => {
		const p1 = await createProject(a, { name: 'P1' });
		const p2 = await createProject(a, { name: 'P2' });
		const pb = await createProject(b, { name: 'PB' });
		await createIdea(a, { title: 'x', projectId: p1.id });
		await createIdea(a, { title: 'y', projectId: p1.id });
		await createIdea(a, { title: 'inbox' });
		await createIdea(b, { title: 'b1', projectId: pb.id });
		const counts = await countIdeasByProject(a);
		expect(counts).toEqual({ [p1.id]: 2 });
		expect(counts[p2.id]).toBeUndefined();
		expect(await countIdeasByProject(b)).toEqual({ [pb.id]: 1 });
	});
});

describe('listIdeas search and sort', () => {
	const titles = async (userId: string, filter: Parameters<typeof listIdeas>[1]) =>
		(await listIdeas(userId, filter)).map((i) => i.title);

	it('matches title', async () => {
		await createIdea(a, { title: 'Garden planner' });
		await createIdea(a, { title: 'Bike route' });
		expect(await titles(a, { q: 'garden' })).toEqual(['Garden planner']);
	});

	it('matches body', async () => {
		await createIdea(a, { title: 'Pi', body: 'uses a raspberry pi' });
		await createIdea(a, { title: 'Other', body: 'nothing' });
		expect(await titles(a, { q: 'RASPBERRY' })).toEqual(['Pi']);
	});

	it('wildcards are literal', async () => {
		await createIdea(a, { title: '50% off' });
		await createIdea(a, { title: '500 off' });
		expect(await titles(a, { q: '%' })).toEqual(['50% off']);
		await createIdea(a, { title: 'a_b' });
		await createIdea(a, { title: 'axb' });
		expect(await titles(a, { q: '_' })).toEqual(['a_b']);
		await createIdea(a, { title: 'a\\b' });
		expect(await titles(a, { q: '\\' })).toEqual(['a\\b']);
	});

	it('other users never match', async () => {
		await createIdea(b, { title: 'Garden secret' });
		await createIdea(a, { title: 'Garden mine' });
		expect(await titles(a, { q: 'garden' })).toEqual(['Garden mine']);
	});

	it('combines with stage and project', async () => {
		const p = await createProject(a, { name: 'P' });
		const planned = (await createIdea(a, { title: 'x one' }))!;
		await updateIdea(a, planned.id, { stage: 'planned' });
		await createIdea(a, { title: 'x two', projectId: p.id });
		await createIdea(a, { title: 'y three', projectId: p.id });
		expect(await titles(a, { q: 'x', stage: 'planned' })).toEqual(['x one']);
		expect(await titles(a, { q: 'x', projectId: p.id })).toEqual(['x two']);
	});

	it('blank and long q', async () => {
		await createIdea(a, { title: 'one' });
		await createIdea(a, { title: 'two' });
		expect(await listIdeas(a, { q: '   ' })).toHaveLength(2);
		await expect(listIdeas(a, { q: 'z'.repeat(300) })).resolves.toEqual([]);
		// The query is cut to 200 characters, so the extra 'X' is ignored.
		await createIdea(a, { title: 'cap', body: 'z'.repeat(200) + 'Y' });
		expect(await titles(a, { q: 'z'.repeat(200) + 'X' })).toEqual(['cap']);
	});

	it('sort updated', async () => {
		const first = (await createIdea(a, { title: 'A' }))!;
		await sleep(20);
		await createIdea(a, { title: 'B' });
		await sleep(20);
		await updateIdea(a, first.id, { title: 'A2' });
		expect(await titles(a, { sort: 'updated' })).toEqual(['A2', 'B']);
		expect(await titles(a, {})).toEqual(['B', 'A2']);
	});

	it('inbox with projectId throws', async () => {
		const p = await createProject(a, { name: 'P' });
		const err = await listIdeas(a, { inbox: true, projectId: p.id }).catch((e) => e);
		expect(err).toBeInstanceOf(ValidationError);
		expect(err.field).toBe('filter');
	});
});

describe('countIdeasByStage', () => {
	it("counts all of the caller's ideas, Inbox included", async () => {
		const p = await createProject(a, { name: 'P' });
		await createIdea(a, { title: 'x', projectId: p.id });
		await createIdea(a, { title: 'inbox' });
		const done = (await createIdea(a, { title: 'done' }))!;
		await updateIdea(a, done.id, { stage: 'shipped' });
		await createIdea(b, { title: 'theirs' });
		expect(await countIdeasByStage(a)).toEqual({ idea: 2, shipped: 1 });
	});

	it('is empty for a new user', async () => {
		expect(await countIdeasByStage(a)).toEqual({});
	});
});

describe('countIdeasByProjectStage', () => {
	it("counts the caller's ideas per project and stage", async () => {
		const p1 = await createProject(a, { name: 'P1' });
		const p2 = await createProject(a, { name: 'P2' });
		const pb = await createProject(b, { name: 'PB' });
		await createIdea(a, { title: 'x', projectId: p1.id });
		await createIdea(a, { title: 'y', projectId: p1.id });
		const z = (await createIdea(a, { title: 'z', projectId: p1.id }))!;
		await updateIdea(a, z.id, { stage: 'building' });
		await createIdea(a, { title: 'inbox' });
		await createIdea(b, { title: 'b1', projectId: pb.id });
		const b2 = (await createIdea(b, { title: 'b2', projectId: pb.id }))!;
		await updateIdea(b, b2.id, { stage: 'shipped' });
		const counts = await countIdeasByProjectStage(a);
		expect(counts).toEqual({ [p1.id]: { idea: 2, building: 1 } });
		expect(counts[p2.id]).toBeUndefined();
		expect(await countIdeasByProjectStage(b)).toEqual({ [pb.id]: { idea: 1, shipped: 1 } });
	});
});

describe('priority', () => {
	const add = async (user: string, title: string, projectId?: string) => {
		const idea = (await createIdea(user, { title, projectId }))!;
		await sleep(5);
		return idea;
	};
	const order = async (user: string, filter: Parameters<typeof listIdeas>[1] = {}) =>
		(await listIdeas(user, { ...filter, sort: 'priority' })).map((i) => i.title);

	it('starts newest first, then follows the moves', async () => {
		const [one, two, three] = [await add(a, 'One'), await add(a, 'Two'), await add(a, 'Three')];
		expect(await order(a)).toEqual(['Three', 'Two', 'One']);

		expect(await placeIdea(a, one.id, 'idea', { before: two.id })).toBe(true);
		expect(await order(a)).toEqual(['Three', 'One', 'Two']);
		await placeIdea(a, three.id, 'idea', { after: two.id });
		expect(await order(a)).toEqual(['One', 'Two', 'Three']);
		await placeIdea(a, three.id, 'idea', {});
		expect(await order(a)).toEqual(['Three', 'One', 'Two']);

		await add(a, 'Four');
		expect(await order(a)).toEqual(['Four', 'Three', 'One', 'Two']);
		// The other sorts don't change.
		expect((await listIdeas(a)).map((i) => i.title)).toEqual(['Four', 'Three', 'Two', 'One']);
	});

	it('reordering is not an edit and not a stage move', async () => {
		const [one] = [await add(a, 'One'), await add(a, 'Two')];
		await placeIdea(a, one.id, 'idea', {});
		expect(await getIdea(a, one.id)).toEqual(one);
		expect(await listMoves(a, one.id)).toEqual([]);
	});

	it('moves to a place in another stage, and records it', async () => {
		const [x, y, z] = [await add(a, 'X'), await add(a, 'Y'), await add(a, 'Z')];
		await updateIdea(a, x.id, { stage: 'shipped' });
		await sleep(5);
		await updateIdea(a, y.id, { stage: 'shipped' });
		// A stage change without a place goes to the top.
		expect(await order(a, { stage: 'shipped' })).toEqual(['Y', 'X']);
		await placeIdea(a, z.id, 'shipped', { after: y.id });
		expect(await order(a, { stage: 'shipped' })).toEqual(['Y', 'Z', 'X']);
		expect(await listMoves(a, z.id)).toMatchObject([{ from: 'idea', to: 'shipped' }]);
		expect((await getIdea(a, z.id))!.shippedAt).toBeInstanceOf(Date);
	});

	it('saving an idea without changing its stage keeps its place', async () => {
		const [one] = [await add(a, 'One'), await add(a, 'Two')];
		await updateIdea(a, one.id, { title: 'One again', stage: 'idea' });
		expect(await order(a)).toEqual(['Two', 'One again']);
	});

	it('goes stage by stage, and a project keeps the same order', async () => {
		const project = await createProject(a, { name: 'P' });
		const one = await add(a, 'One', project.id);
		await add(a, 'Loose');
		const two = await add(a, 'Two', project.id);
		const built = await add(a, 'Built');
		await updateIdea(a, built.id, { stage: 'building' });
		await placeIdea(a, one.id, 'idea', { before: two.id });
		expect(await order(a)).toEqual(['One', 'Two', 'Loose', 'Built']);
		expect(await order(a, { projectId: project.id })).toEqual(['One', 'Two']);
	});

	it("leaves other people's ideas alone", async () => {
		const [mine, theirs] = [await add(a, 'Mine'), await add(b, 'Theirs')];
		expect(await placeIdea(a, theirs.id, 'building', {})).toBe(false);
		expect((await getIdea(b, theirs.id))!.stage).toBe('idea');
		// Someone else's idea is no neighbour, so the move still works and goes to the top.
		expect(await placeIdea(a, mine.id, 'idea', { after: theirs.id })).toBe(true);
		expect(await placeIdea(a, 'missing', 'idea', {})).toBe(false);
	});
});
