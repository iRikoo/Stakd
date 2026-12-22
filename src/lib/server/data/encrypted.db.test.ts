import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { db } from '#lib/server/db/index.ts';
import { createTestUser, deleteTestUser } from '#lib/server/test/users.ts';
import {
	addStep,
	createIdea,
	createProject,
	getIdea,
	listIdeas,
	listProjects,
	listTags,
	updateIdea
} from './index.ts';

let user: string;
beforeAll(async () => {
	user = (await createTestUser()).id;
});
afterAll(() => deleteTestUser(user));

it('nothing the user wrote is readable in the database', async () => {
	const project = await createProject(user, { name: 'Zebra project' });
	const idea = (await createIdea(user, {
		title: 'Zebra title',
		body: 'Zebra note',
		projectId: project.id
	}))!;
	await updateIdea(user, idea.id, { link: 'zebra.example/x', tags: 'zebra tag' });
	await addStep(user, idea.id, 'Zebra step');

	const [rows] = (await db.execute(sql`
		select i.title, i.body, i.link, p.name, s.text, t.tag
		from ideas i
		join projects p on p.id = i.project_id
		join steps s on s.idea_id = i.id
		join idea_tags t on t.idea_id = i.id
		where i.id = ${idea.id}`)) as unknown as [Record<string, string>[]];
	expect(rows).toHaveLength(1);
	expect(Object.keys(rows[0])).toHaveLength(6);
	for (const value of Object.values(rows[0])) expect(value).toMatch(/^v1:[A-Za-z0-9+/=]+$/);

	expect(await getIdea(user, idea.id)).toMatchObject({
		title: 'Zebra title',
		body: 'Zebra note',
		link: 'https://zebra.example/x',
		tags: ['zebra tag'],
		steps: [{ text: 'Zebra step' }]
	});
});

it('search ignores case and accents, in every field', async () => {
	const idea = (await createIdea(user, { title: 'Crème brûlée', body: 'Torch it' }))!;
	await updateIdea(user, idea.id, { tags: 'Pâtisserie' });
	await addStep(user, idea.id, 'Buy RAMEKINS');
	for (const q of ['CREME BRULEE', 'torch', 'patis', 'ramekin']) {
		expect((await listIdeas(user, { q })).map((i) => i.id)).toEqual([idea.id]);
	}
	expect(await listIdeas(user, { tag: 'patisserie' })).toHaveLength(1);
	// An accent on its own is not a search for everything.
	expect(await listIdeas(user, { q: '\u0301' })).toEqual([]);
});

it('projects and tags come back A to Z', async () => {
	await createProject(user, { name: 'banana' });
	await createProject(user, { name: 'Apple' });
	expect((await listProjects(user)).map((p) => p.name)).toEqual([
		'Apple',
		'banana',
		'Zebra project'
	]);
	const idea = (await createIdea(user, { title: 'Tagged' }))!;
	expect((await updateIdea(user, idea.id, { tags: 'web, app, zebra tag' }))!.tags).toEqual([
		'app',
		'web',
		'zebra tag'
	]);
	expect(await listTags(user)).toEqual(['app', 'pâtisserie', 'web', 'zebra tag']);
});
