import { sql } from 'drizzle-orm';
import {
	boolean,
	index,
	int,
	mediumtext,
	mysqlEnum,
	mysqlTable,
	timestamp,
	uniqueIndex,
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
		link: varchar('link', { length: 500 }),
		stage: mysqlEnum('stage', STAGES).notNull().default('idea'),
		shippedAt: timestamp('shipped_at', { fsp: 3 }),
		/** Reminders about this idea from before this moment stay hidden. */
		noticesDismissedAt: timestamp('notices_dismissed_at', { fsp: 3 }),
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

/** An idea's checklist. The first one not done is its next step. */
export const steps = mysqlTable(
	'steps',
	{
		id: varchar('id', { length: 36 }).primaryKey(),
		ideaId: varchar('idea_id', { length: 36 })
			.notNull()
			.references(() => ideas.id, { onDelete: 'cascade' }),
		text: varchar('text', { length: 200 }).notNull(),
		done: boolean('done').notNull().default(false),
		position: int('position').notNull()
	},
	(table) => [index('steps_idea_position_idx').on(table.ideaId, table.position)]
);

export const ideaTags = mysqlTable(
	'idea_tags',
	{
		id: varchar('id', { length: 36 }).primaryKey(),
		ideaId: varchar('idea_id', { length: 36 })
			.notNull()
			.references(() => ideas.id, { onDelete: 'cascade' }),
		tag: varchar('tag', { length: 30 }).notNull()
	},
	(table) => [uniqueIndex('idea_tags_idea_tag_idx').on(table.ideaId, table.tag)]
);

/** Each time an idea changed stage. Being added isn't a move; that date is on the idea. */
export const stageMoves = mysqlTable(
	'stage_moves',
	{
		id: varchar('id', { length: 36 }).primaryKey(),
		ideaId: varchar('idea_id', { length: 36 })
			.notNull()
			.references(() => ideas.id, { onDelete: 'cascade' }),
		fromStage: mysqlEnum('from_stage', STAGES).notNull(),
		toStage: mysqlEnum('to_stage', STAGES).notNull(),
		movedAt: timestamp('moved_at', { fsp: 3 }).notNull()
	},
	(table) => [index('stage_moves_idea_moved_idx').on(table.ideaId, table.movedAt)]
);

export * from './auth.schema.ts';
