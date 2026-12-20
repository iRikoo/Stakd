import { describe, expect, it } from 'vitest';
import { returnTo } from './idea-actions.ts';

describe('returnTo', () => {
	it('drops the action key and keeps the other params', () => {
		expect(returnTo(new URL('http://x/app/list?/stage&q=a&stage=idea'))).toBe(
			'/app/list?q=a&stage=idea'
		);
	});
	it('gives the bare path when only the action key is present', () => {
		expect(returnTo(new URL('http://x/app?/create'))).toBe('/app');
	});
});
