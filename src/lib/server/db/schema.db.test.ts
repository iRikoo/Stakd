import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { db } from '#lib/server/db/index.ts';
import { ideas, projects, user } from '#lib/server/db/schema.ts';
import { createTestUser, deleteTestUser } from '#lib/server/test/users.ts';

describe('schema', () => {
	it('test user lifecycle', async () => {
		const u = await createTestUser();
		try {
			expect(await db.select().from(user).where(eq(user.id, u.id))).toHaveLength(1);

			const projectId = crypto.randomUUID();
			const ideaId = crypto.randomUUID();
			await db.insert(projects).values({ id: projectId, userId: u.id, name: 'P' });
			await db.insert(ideas).values({ id: ideaId, userId: u.id, projectId, title: 'I' });

			const [idea] = await db.select().from(ideas).where(eq(ideas.id, ideaId));
			expect(idea.stage).toBe('idea');
			expect(idea.projectId).toBe(projectId);
		} finally {
			await deleteTestUser(u.id);
		}

		expect(await db.select().from(user).where(eq(user.id, u.id))).toHaveLength(0);
		expect(await db.select().from(projects).where(eq(projects.userId, u.id))).toHaveLength(0);
		expect(await db.select().from(ideas).where(eq(ideas.userId, u.id))).toHaveLength(0);
	});
});
