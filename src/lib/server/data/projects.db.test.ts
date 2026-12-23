import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { ideas, projects } from '#lib/server/db/schema.ts';
import { createTestUser, deleteTestUser } from '#lib/server/test/users.ts';
import {
	ValidationError,
	createProject,
	deleteProject,
	getProject,
	listProjects,
	renameProject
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

describe('projects data module', () => {
	it('stops at 200 projects', async () => {
		await db
			.insert(projects)
			.values(
				Array.from({ length: 200 }, () => ({ id: crypto.randomUUID(), userId: a, name: 'P' }))
			);
		await expect(createProject(a, { name: 'One more' })).rejects.toMatchObject({ field: 'name' });
		await expect(createProject(b, { name: 'Mine' })).resolves.toBeTruthy();
	});

	it('rejects non-string names with ValidationError', async () => {
		for (const bad of [null, {}]) {
			await expect(createProject(a, { name: bad as any })).rejects.toMatchObject({
				name: 'ValidationError',
				field: 'name'
			});
		}
		const p = await createProject(a, { name: 'Ok' });
		await expect(renameProject(a, p.id, {} as any)).rejects.toBeInstanceOf(ValidationError);
	});

	it('owner CRUD', async () => {
		const zed = await createProject(a, { name: 'Zed' });
		const alpha = await createProject(a, { name: 'Alpha' });
		expect(await getProject(a, zed.id)).toEqual(zed);
		expect((await listProjects(a)).map((p) => p.name)).toEqual(['Alpha', 'Zed']);

		await sleep(20);
		const renamed = await renameProject(a, alpha.id, 'Beta');
		expect(renamed?.name).toBe('Beta');
		expect(renamed!.updatedAt.getTime()).toBeGreaterThan(alpha.updatedAt.getTime());

		expect(await deleteProject(a, alpha.id)).toBe(true);
		expect(await getProject(a, alpha.id)).toBeNull();
		expect(await deleteProject(a, alpha.id)).toBe(false);
	});

	it('other user cannot see or change', async () => {
		const p = await createProject(a, { name: 'Mine' });
		expect(await getProject(b, p.id)).toBeNull();
		expect(await listProjects(b)).toEqual([]);
		expect(await renameProject(b, p.id, 'Stolen')).toBeNull();
		expect((await getProject(a, p.id))?.name).toBe('Mine');
		expect(await deleteProject(b, p.id)).toBe(false);
		expect(await getProject(a, p.id)).not.toBeNull();
	});

	it('validation', async () => {
		for (const name of ['', '   ', 'x'.repeat(101)]) {
			await expect(createProject(a, { name })).rejects.toMatchObject({
				name: 'ValidationError',
				field: 'name'
			});
			await expect(createProject(a, { name })).rejects.toBeInstanceOf(ValidationError);
		}
		expect(await listProjects(a)).toEqual([]);

		const p = await createProject(a, { name: '  Trip  ' });
		expect(p.name).toBe('Trip');
		await expect(renameProject(a, p.id, '   ')).rejects.toBeInstanceOf(ValidationError);
		expect((await getProject(a, p.id))?.name).toBe('Trip');
		expect((await createProject(a, { name: 'x'.repeat(100) })).name).toHaveLength(100);
	});

	it('counts characters, not UTF-16 units', async () => {
		const emoji = '\u{1F600}';
		const ok = await createProject(a, { name: emoji.repeat(100) });
		expect((await getProject(a, ok.id))?.name).toBe(emoji.repeat(100));
		await expect(createProject(a, { name: emoji.repeat(101) })).rejects.toBeInstanceOf(
			ValidationError
		);
	});

	it('rows have no user_id', async () => {
		const p = await createProject(a, { name: 'P' });
		const keys = ['createdAt', 'id', 'name', 'updatedAt'];
		for (const row of [p, await getProject(a, p.id), (await listProjects(a))[0]]) {
			expect(Object.keys(row!).sort()).toEqual(keys);
		}
		expect(Object.keys((await renameProject(a, p.id, 'Q'))!).sort()).toEqual(keys);
	});

	it('delete unassigns only own ideas in the project', async () => {
		const p = await createProject(a, { name: 'P' });
		const other = await createProject(a, { name: 'Other' });
		const ideaId = crypto.randomUUID();
		const keptId = crypto.randomUUID();
		await db.insert(ideas).values({ id: ideaId, userId: a, projectId: p.id, title: 'T' });
		await db.insert(ideas).values({ id: keptId, userId: a, projectId: other.id, title: 'K' });
		expect(await deleteProject(a, p.id)).toBe(true);
		const [row] = await db.select().from(ideas).where(eq(ideas.id, ideaId));
		expect(row.projectId).toBeNull();
		const [kept] = await db.select().from(ideas).where(eq(ideas.id, keptId));
		expect(kept.projectId).toBe(other.id);
		expect(await db.select().from(projects).where(eq(projects.id, p.id))).toEqual([]);
	});
});
