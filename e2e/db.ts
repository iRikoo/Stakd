import mysql from 'mysql2/promise';
import { assertLocalTestDb } from '../src/lib/server/test/db-guard.ts';

/** Runs one statement, only ever against the local Docker database. */
async function run(sql: string, values: (string | number)[]): Promise<void> {
	if (!process.env.DATABASE_URL) process.loadEnvFile('.env');
	const url = process.env.DATABASE_URL ?? '';
	assertLocalTestDb(url);
	const db = await mysql.createConnection(url);
	try {
		await db.execute(sql, values);
	} finally {
		await db.end();
	}
}

/** Makes an idea look untouched for `days`. */
export const backdateIdea = (id: string, days: number) =>
	run('update ideas set updated_at = date_sub(updated_at, interval ? day) where id = ?', [
		days,
		id
	]);

/** Turns a password account into one that only signs in with Google. */
export const makeGoogleOnly = (email: string) =>
	run(
		"update account set provider_id = 'google', password = null where user_id = (select id from user where email = ?)",
		[email]
	);
