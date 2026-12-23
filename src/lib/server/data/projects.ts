import { and, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { ideas, projects } from '#lib/server/db/schema.ts';
import { ValidationError } from './errors.ts';
import { compareText } from './text.ts';
import { charCount } from './validate.ts';

export type Project = { id: string; name: string; createdAt: Date; updatedAt: Date };

const MAX_NAME = 100;
const MAX_PROJECTS = 200;

const columns = {
	id: projects.id,
	name: projects.name,
	createdAt: projects.createdAt,
	updatedAt: projects.updatedAt
};

function cleanName(raw: string): string {
	const name = typeof raw === 'string' ? raw.trim() : '';
	if (!name) throw new ValidationError('name', 'Name is required');
	if (charCount(name) > MAX_NAME) {
		throw new ValidationError('name', `Name must be at most ${MAX_NAME} characters`);
	}
	return name;
}

export async function listProjects(userId: string): Promise<Project[]> {
	const rows = await db.select(columns).from(projects).where(eq(projects.userId, userId));
	return rows.sort((a, b) => compareText(a.name, b.name));
}

export async function getProject(userId: string, id: string): Promise<Project | null> {
	const [row] = await db
		.select(columns)
		.from(projects)
		.where(and(eq(projects.id, id), eq(projects.userId, userId)))
		.limit(1);
	return row ?? null;
}

export async function createProject(userId: string, input: { name: string }): Promise<Project> {
	const name = cleanName(input.name);
	if ((await db.$count(projects, eq(projects.userId, userId))) >= MAX_PROJECTS) {
		throw new ValidationError(
			'name',
			`You can have at most ${MAX_PROJECTS} projects. Delete some first.`
		);
	}
	const id = crypto.randomUUID();
	const now = new Date();
	await db.insert(projects).values({ id, userId, name, createdAt: now, updatedAt: now });
	const created = await getProject(userId, id);
	if (!created) throw new Error('Failed to create project');
	return created;
}

export async function renameProject(
	userId: string,
	id: string,
	name: string
): Promise<Project | null> {
	const clean = cleanName(name);
	await db
		.update(projects)
		.set({ name: clean, updatedAt: new Date() })
		.where(and(eq(projects.id, id), eq(projects.userId, userId)));
	return getProject(userId, id);
}

export async function deleteProject(userId: string, id: string): Promise<boolean> {
	return db.transaction(async (tx) => {
		const [owned] = await tx
			.select({ id: projects.id })
			.from(projects)
			.where(and(eq(projects.id, id), eq(projects.userId, userId)))
			.limit(1);
		if (!owned) return false;
		await tx
			.update(ideas)
			.set({ projectId: null, updatedAt: new Date() })
			.where(and(eq(ideas.userId, userId), eq(ideas.projectId, id)));
		const [result] = await tx
			.delete(projects)
			.where(and(eq(projects.id, id), eq(projects.userId, userId)));
		return result.affectedRows > 0;
	});
}
