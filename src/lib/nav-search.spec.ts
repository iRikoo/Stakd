import { describe, expect, it } from 'vitest';
import { navSearch } from './nav-search.ts';

const u = (qs: string) => new URL('http://x/app/list' + qs);

describe('navSearch', () => {
	it('searches the page on search routes and keeps the other params', () => {
		expect(navSearch(u('?stage=idea&q=a%20'), '/app/list')).toEqual({
			here: true,
			q: 'a',
			hidden: [['stage', 'idea']]
		});
	});
	it('keeps one entry per name, first value wins', () => {
		expect(navSearch(u('?stage=idea&stage=idea&stage=planned'), '/app/list').hidden).toEqual([
			['stage', 'idea']
		]);
	});
	it('drops action keys', () => {
		expect(navSearch(u('?/stage&sort=updated'), '/app/list').hidden).toEqual([['sort', 'updated']]);
	});
	it('sends other pages to the list with nothing carried over', () => {
		expect(navSearch(u('?q=a&x=1'), '/app/projects')).toEqual({ here: false, q: '', hidden: [] });
	});
});
