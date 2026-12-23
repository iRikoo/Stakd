import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';
import { setNotesKey } from './encryption.ts';
import { DATABASE_URL, NOTES_KEY } from '$app/env/private';

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

setNotesKey(NOTES_KEY);

// Vercel pauses idle servers, which would leave connections hanging open. So they close after five
// quiet seconds, and the server stays awake until they have.
const client = mysql.createPool({ uri: DATABASE_URL, maxIdle: 1, idleTimeout: 5000 });
attachDatabasePool(client.pool);

export const db = drizzle(client, { schema, mode: 'default' });
