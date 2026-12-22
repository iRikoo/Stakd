import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';
import { setNotesKey } from './encryption.ts';
import { DATABASE_URL, NOTES_KEY } from '$app/env/private';

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

setNotesKey(NOTES_KEY);

const client = mysql.createPool(DATABASE_URL);

export const db = drizzle(client, { schema, mode: 'default' });
