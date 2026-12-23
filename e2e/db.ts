import mysql from 'mysql2/promise';
import { assertLocalTestDb } from '../src/lib/server/test/db-guard.ts';

/** Runs one statement, only ever against the local Docker database. */
async function run(sql: string, values: (string | number)[]): Promise<unknown> {
	if (!process.env.DATABASE_URL) process.loadEnvFile('.env');
	const url = process.env.DATABASE_URL ?? '';
	assertLocalTestDb(url);
	const db = await mysql.createConnection(url);
	try {
		return (await db.execute(sql, values))[0];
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

export async function userIdOf(email: string): Promise<string> {
	const rows = (await run('select id from user where email = ?', [email])) as { id: string }[];
	return rows[0].id;
}

/** How many rows still belong to a person: their account, sessions, sign-ins, ideas and projects. */
export async function countRows(userId: string): Promise<number> {
	const rows = (await run(
		`select (select count(*) from user where id = ?)
			+ (select count(*) from session where user_id = ?)
			+ (select count(*) from account where user_id = ?)
			+ (select count(*) from ideas where user_id = ?)
			+ (select count(*) from projects where user_id = ?) as n`,
		Array(5).fill(userId)
	)) as { n: number }[];
	return Number(rows[0].n);
}
