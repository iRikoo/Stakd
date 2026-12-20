import mysql from 'mysql2/promise';

/** Insert a project for a user straight into the test database (the UI for it comes later). */
export async function seedProject(userId: string, name: string): Promise<string> {
	if (!process.env.DATABASE_URL) process.loadEnvFile('.env');
	const conn = await mysql.createConnection(process.env.DATABASE_URL!);
	try {
		const id = crypto.randomUUID();
		await conn.execute('INSERT INTO projects (id, user_id, name) VALUES (?, ?, ?)', [
			id,
			userId,
			name
		]);
		return id;
	} finally {
		await conn.end();
	}
}
