import { asc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { ideas, ideaTags } from '#lib/server/db/schema.ts';
import { ValidationError } from './errors.ts';
import { charCount } from './validate.ts';

const MAX_TAG = 30;
const MAX_TAGS = 10;

/** "Web, #Game, web" becomes ["web", "game"]. */
export function cleanTags(raw: string): string[] {
	if (typeof raw !== 'string') throw new ValidationError('tags', 'Tags must be text');
	const tags = raw
		.split(/[,\n]/)
		.map((t) => t.trim().replace(/^#+/, '').trim().replace(/\s+/g, ' ').toLowerCase())
		.filter(Boolean);
	const unique = [...new Set(tags)];
	if (unique.length > MAX_TAGS) {
		throw new ValidationError('tags', `Use at most ${MAX_TAGS} tags`);
	}
	if (unique.some((t) => charCount(t) > MAX_TAG)) {
		throw new ValidationError('tags', `Each tag must be at most ${MAX_TAG} characters`);
	}
	return unique;
}

/** Every tag the user has on at least one idea, A to Z. */
export async function listTags(userId: string): Promise<string[]> {
	const rows = await db
		.selectDistinct({ tag: ideaTags.tag })
		.from(ideaTags)
		.innerJoin(ideas, eq(ideas.id, ideaTags.ideaId))
		.where(eq(ideas.userId, userId))
		.orderBy(asc(ideaTags.tag));
	return rows.map((r) => r.tag);
}
