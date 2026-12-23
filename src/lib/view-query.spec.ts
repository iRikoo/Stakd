import { describe, expect, it } from 'vitest';
import { actionHref, parseViewQuery, toFilter } from './view-query.ts';

const u = (qs: string) => new URL('http://x/app/list' + qs);
const ids = ['p1', 'p2'];

describe('parseViewQuery', () => {
	it('defaults for an empty URL', () => {
		expect(parseViewQuery(u(''), ids)).toEqual({
			q: '',
			project: '',
			stage: '',
			tag: '',
			sort: 'created'
		});
	});
	it('keeps a known project id and inbox', () => {
		expect(parseViewQuery(u('?project=p2'), ids).project).toBe('p2');
		expect(parseViewQuery(u('?project=inbox'), ids).project).toBe('inbox');
	});
	it('drops a foreign or unknown project id', () => {
		expect(parseViewQuery(u('?project=other'), ids).project).toBe('');
	});
	it('drops an unknown stage and sort', () => {
		expect(parseViewQuery(u('?stage=nope'), ids).stage).toBe('');
		expect(parseViewQuery(u('?stage=planned&sort=updated'), ids)).toMatchObject({
			stage: 'planned',
			sort: 'updated'
		});
		expect(parseViewQuery(u('?sort=priority'), ids).sort).toBe('priority');
		expect(parseViewQuery(u('?sort=weird'), ids).sort).toBe('created');
	});
	it('keeps only a tag that is in use', () => {
		expect(parseViewQuery(u('?tag=web'), ids, ['web']).tag).toBe('web');
		expect(parseViewQuery(u('?tag=nope'), ids, ['web']).tag).toBe('');
	});
	it('trims and caps q', () => {
		expect(parseViewQuery(u('?q=%20%20hi%20'), ids).q).toBe('hi');
		expect(parseViewQuery(u('?q=' + 'a'.repeat(300)), ids).q).toHaveLength(200);
	});
});

describe('toFilter', () => {
	const base = { q: '', project: '', stage: '', tag: '', sort: 'created' } as const;
	it('leaves out empty values', () => {
		expect(toFilter(base)).toEqual({});
	});
	it('maps inbox and project ids', () => {
		expect(toFilter({ ...base, project: 'inbox' })).toEqual({ inbox: true });
		expect(toFilter({ ...base, project: 'p1' })).toEqual({ projectId: 'p1' });
	});
	it('passes q, stage and sort', () => {
		expect(toFilter({ ...base, sort: 'priority' })).toEqual({ sort: 'priority' });
		expect(toFilter({ q: 'a', project: '', stage: 'idea', tag: 'web', sort: 'updated' })).toEqual({
			q: 'a',
			stage: 'idea',
			tag: 'web',
			sort: 'updated'
		});
	});
});

describe('actionHref', () => {
	it('keeps the query after the action name', () => {
		expect(actionHref(u('?q=a&stage=idea'), 'stage')).toBe('?/stage&q=a&stage=idea');
	});
	it('is bare without a query and drops an old action key', () => {
		expect(actionHref(u(''), 'create')).toBe('?/create');
		expect(actionHref(u('?/stage&q=a'), 'create')).toBe('?/create&q=a');
	});
});
