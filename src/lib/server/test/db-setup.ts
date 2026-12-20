import { DATABASE_URL } from '$app/env/private';
import { assertLocalTestDb } from './db-guard.ts';

// Runs before every db test file, before any query is made.
assertLocalTestDb(DATABASE_URL ?? '');
