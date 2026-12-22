import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { ideas, ideaTags } from '#lib/server/db/schema.ts';
import { ValidationError } from './errors.ts';
import { compareText, fold } from './text.ts';
import { charCount } from './validate.ts';

const MAX_TAG = 30;
const MAX_TAGS = 10;

/** "Web, #Game, web" becomes ["web", "game"]. Tags that differ only by accents count as one. */
export function cleanTags(raw: string): string[] {
	if (typeof raw !== 'string') throw new ValidationError('tags', 'Tags must be text');
	const tags = raw
		.split(/[,\n]/)
		.map((t) => t.trim().replace(/^#+/, '').trim().replace(/\s+/g, ' ').toLowerCase())
		.filter(Boolean);
	const unique = distinct(tags);
	if (unique.length > MAX_TAGS) {
		throw new ValidationError('tags', `Use at most ${MAX_TAGS} tags`);
	}
	if (unique.some((t) => charCount(t) > MAX_TAG)) {
		throw new ValidationError('tags', `Each tag must be at most ${MAX_TAG} characters`);
	}
	return unique;
}

function distinct(tags: string[]): string[] {
	const seen = new Map<string, string>();
	for (const tag of tags) if (!seen.has(fold(tag))) seen.set(fold(tag), tag);
	return [...seen.values()];
}

/** Every tag the user has on at least one idea, A to Z. */
export async function listTags(userId: string): Promise<string[]> {
	const rows = await db
		.select({ tag: ideaTags.tag })
		.from(ideaTags)
		.innerJoin(ideas, eq(ideas.id, ideaTags.ideaId))
		.where(eq(ideas.userId, userId));
	return distinct(rows.map((r) => r.tag)).sort(compareText);
}
