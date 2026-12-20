import { index, mysqlEnum, mysqlTable, text, timestamp, varchar } from 'drizzle-orm/mysql-core';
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
		createdAt: timestamp('created_at', { fsp: 3 }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { fsp: 3 }).defaultNow().notNull()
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
		body: text('body'),
		stage: mysqlEnum('stage', STAGES).notNull().default('idea'),
		createdAt: timestamp('created_at', { fsp: 3 }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { fsp: 3 }).defaultNow().notNull()
	},
	(table) => [
		index('ideas_user_stage_idx').on(table.userId, table.stage),
		index('ideas_user_project_idx').on(table.userId, table.projectId)
	]
);

export * from './auth.schema.ts';
