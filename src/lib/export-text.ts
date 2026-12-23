import { shortDate } from '#lib/age.ts';
import type { Move } from '#lib/history.ts';
import { plural } from '#lib/plural.ts';
import { STAGE_LABELS } from '#lib/stages.ts';
import type { Idea, Project } from '#lib/types.ts';

type Input = {
	user: { name: string; email: string; createdAt: Date };
	projects: readonly Pick<Project, 'id' | 'name'>[];
	ideas: readonly Idea[];
	/** Each idea's stage changes, by idea id. */
	moves: ReadonlyMap<string, readonly Move[]>;
	now: Date;
};

const RULE = '='.repeat(40);

const date = (d: Date) => shortDate(d, 'UTC');

/** Indents each line, leaving blank lines blank. */
const indent = (lines: string[]) => lines.map((line) => (line.trim() ? `    ${line}` : ''));

const block = (label: string, lines: string[]) =>
	lines.length ? [`${label}:`, ...indent(lines)] : [];

function ideaLines(idea: Idea, moves: readonly Move[]): string[] {
	const details = [
		`Stage: ${STAGE_LABELS[idea.stage]}`,
		`Added: ${date(idea.createdAt)}`,
		`Last changed: ${date(idea.updatedAt)}`,
		...(idea.shippedAt ? [`Shipped: ${date(idea.shippedAt)}`] : []),
		...(idea.link ? [`Link: ${idea.link}`] : []),
		...(idea.tags.length ? [`Tags: ${idea.tags.join(', ')}`] : []),
		...block(
			'Steps',
			idea.steps.map((s) => `[${s.done ? 'x' : ' '}] ${s.text}`)
		),
		...block(
			'Moves',
			moves.map((m) => `${date(m.at)}: ${STAGE_LABELS[m.from]} to ${STAGE_LABELS[m.to]}`)
		),
		...block('Note', idea.body ? idea.body.split(/\r\n|\r|\n/) : [])
	];
	return [idea.title, ...indent(details), ''];
}

/** Everything a person has saved, as a text file they can read without StackNote. */
export function exportText({ user, projects, ideas, moves, now }: Input): string {
	const group = (name: string, list: readonly Idea[]) => [
		RULE,
		name,
		RULE,
		'',
		...(list.length
			? list.flatMap((idea) => ideaLines(idea, moves.get(idea.id) ?? []))
			: ['No ideas here.', ''])
	];
	// By "no listed project" rather than "no project", so an idea can never be left out.
	const known = new Set(projects.map((p) => p.id));
	const inbox = ideas.filter((i) => !i.projectId || !known.has(i.projectId));
	return [
		"StackNote: everything you've saved",
		'',
		`${user.name} (${user.email})`,
		`Joined ${date(user.createdAt)}`,
		`Downloaded ${date(now)}`,
		`${plural(ideas.length, 'idea')}, ${plural(projects.length, 'project')}. Dates are in UTC.`,
		'',
		...projects.flatMap((p) =>
			group(
				p.name,
				ideas.filter((i) => i.projectId === p.id)
			)
		),
		...(inbox.length ? group('Inbox', inbox) : [])
	].join('\n');
}
