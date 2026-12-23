import { expect, it } from 'vitest';
import type { Idea } from '#lib/types.ts';
import { exportText } from './export-text.ts';

const at = (day: number) => new Date(Date.UTC(2026, 11, day, 23, 30));
const user = { name: 'Ada', email: 'ada@example.test', createdAt: at(1) };
const now = at(23);

const idea = (over: Partial<Idea>): Idea => ({
	id: 'i1',
	title: 'Tiny game',
	body: null,
	link: null,
	stage: 'idea',
	projectId: null,
	shippedAt: null,
	createdAt: at(2),
	updatedAt: at(2),
	steps: [],
	tags: [],
	...over
});

it('writes everything about an idea under its project', () => {
	const text = exportText({
		user,
		projects: [{ id: 'p1', name: 'Garden' }],
		ideas: [
			idea({
				projectId: 'p1',
				stage: 'shipped',
				link: 'https://example.test/x',
				tags: ['game', 'web'],
				steps: [
					{ id: 's1', text: 'Draw it', done: true },
					{ id: 's2', text: 'Post it', done: false }
				],
				body: 'First line\r\n\r\nLast line',
				updatedAt: at(5),
				shippedAt: at(4)
			})
		],
		moves: new Map([['i1', [{ from: 'idea', to: 'shipped', at: at(4) }]]]),
		now
	});
	expect(text).toBe(`StackNote: everything you've saved

Ada (ada@example.test)
Joined Dec 1, 2026
Downloaded Dec 23, 2026
1 idea, 1 project. Dates are in UTC.

========================================
Garden
========================================

Tiny game
    Stage: Shipped
    Added: Dec 2, 2026
    Last changed: Dec 5, 2026
    Shipped: Dec 4, 2026
    Link: https://example.test/x
    Tags: game, web
    Steps:
        [x] Draw it
        [ ] Post it
    Moves:
        Dec 4, 2026: Idea to Shipped
    Note:
        First line

        Last line
`);
});

it('keeps empty projects, and puts ideas without a project in the Inbox at the end', () => {
	const text = exportText({
		user,
		projects: [
			{ id: 'p1', name: 'Attic' },
			{ id: 'p2', name: 'Zoo' }
		],
		ideas: [idea({ title: 'Loose' }), idea({ id: 'i2', title: 'Caged', projectId: 'p2' })],
		moves: new Map(),
		now
	});
	const order = ['Attic', 'No ideas here.', 'Zoo', 'Caged', 'Inbox', 'Loose'];
	const found = order.map((word) => text.indexOf(`\n${word}\n`));
	expect(found).not.toContain(-1);
	expect(found).toEqual([...found].sort((a, b) => a - b));
});

it('works with nothing saved', () => {
	const text = exportText({ user, projects: [], ideas: [], moves: new Map(), now });
	expect(text).toContain('0 ideas, 0 projects.');
	expect(text).not.toContain('Inbox');
});

it('keeps a note that looks like a heading inside its idea', () => {
	const body = '=====\nGarden\n=====';
	const text = exportText({ user, projects: [], ideas: [idea({ body })], moves: new Map(), now });
	expect(text).toContain('    Note:\n        =====\n        Garden\n        =====\n');
});
