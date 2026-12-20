import { describe, expect, it } from 'vitest';
import { loginRedirectPath } from './login-redirect';

describe('loginRedirectPath', () => {
	it('encodes pathname and search', () => {
		expect(loginRedirectPath(new URL('http://x.test/app/x?y=1'))).toBe(
			'/login?redirectTo=%2Fapp%2Fx%3Fy%3D1'
		);
	});
	it('handles a bare path', () => {
		expect(loginRedirectPath(new URL('http://x.test/app'))).toBe('/login?redirectTo=%2Fapp');
	});
});
