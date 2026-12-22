import { sql } from 'drizzle-orm';
import {
	index,
	mediumtext,
	mysqlEnum,
	mysqlTable,
	timestamp,
	varchar
} from 'drizzle-orm/mysql-core';
import { STAGES } from '../../stages.ts';
import { user } from './auth.schema.ts';

export const projects = mysqlTable(
	'projects',
	{
		id: varchar('id', { length: 36 }).primaryKey(),
		userId: varchar('user_id', { length: 36 })
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		name: varchar('name', { length: 100 }).notNull(),
		createdAt: timestamp('created_at', { fsp: 3 })
			.default(sql`(now(3))`)
			.notNull(),
		updatedAt: timestamp('updated_at', { fsp: 3 })
			.default(sql`(now(3))`)
			.notNull()
	},
	(table) => [index('projects_user_id_idx').on(table.userId)]
);

export const ideas = mysqlTable(
	'ideas',
	{
		id: varchar('id', { length: 36 }).primaryKey(),
		userId: varchar('user_id', { length: 36 })
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		projectId: varchar('project_id', { length: 36 }).references(() => projects.id, {
			onDelete: 'set null'
		}),
		title: varchar('title', { length: 200 }).notNull(),
		body: mediumtext('body'),
		nextStep: varchar('next_step', { length: 200 }),
		link: varchar('link', { length: 500 }),
		stage: mysqlEnum('stage', STAGES).notNull().default('idea'),
		shippedAt: timestamp('shipped_at', { fsp: 3 }),
		createdAt: timestamp('created_at', { fsp: 3 })
			.default(sql`(now(3))`)
			.notNull(),
		updatedAt: timestamp('updated_at', { fsp: 3 })
			.default(sql`(now(3))`)
			.notNull()
	},
	(table) => [
		index('ideas_user_stage_idx').on(table.userId, table.stage),
		index('ideas_user_project_idx').on(table.userId, table.projectId)
	]
);

export * from './auth.schema.ts';
