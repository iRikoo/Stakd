import mysql from 'mysql2/promise';
import { assertLocalTestDb } from '../src/lib/server/test/db-guard.ts';

/** Makes an idea look untouched for `days`. Only ever runs against the local Docker database. */
export async function backdateIdea(id: string, days: number): Promise<void> {
	if (!process.env.DATABASE_URL) process.loadEnvFile('.env');
	const url = process.env.DATABASE_URL ?? '';
	assertLocalTestDb(url);
	const db = await mysql.createConnection(url);
	try {
		await db.execute(
			'update ideas set updated_at = date_sub(updated_at, interval ? day) where id = ?',
			[days, id]
		);
	} finally {
		await db.end();
	}
}
