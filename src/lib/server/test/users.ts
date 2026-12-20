import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { user } from '#lib/server/db/schema.ts';

/** Inserts a uniquely named user straight into the `user` table (no sessions or accounts). */
export async function createTestUser(): Promise<{ id: string; email: string }> {
	const id = crypto.randomUUID();
	const email = `dbtest+${crypto.randomUUID()}@example.test`;
	await db.insert(user).values({ id, name: 'DB Test User', email });
	return { id, email };
}

/** Deletes the test user; FKs cascade to their projects and ideas. */
export async function deleteTestUser(id: string): Promise<void> {
	await db.delete(user).where(eq(user.id, id));
}
