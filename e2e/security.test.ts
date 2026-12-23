import { expect, password, signUp, test, uniqueEmail } from './helpers';

test('pages come with security headers', async ({ page }) => {
	await signUp(page, { name: 'Guarded', email: uniqueEmail(), password });
	for (const path of ['/', '/privacy', '/app']) {
		const headers = (await page.request.get(path)).headers();
		expect(headers['content-security-policy'], path).toContain("frame-ancestors 'none'");
		expect(headers['content-security-policy'], path).toMatch(/script-src 'self' 'nonce-/);
		expect(headers['x-frame-options'], path).toBe('DENY');
		expect(headers['x-content-type-options'], path).toBe('nosniff');
		expect(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin');
	}
});

test('the server refuses names that are not short text', async ({ page, baseURL }) => {
	const headers = { origin: baseURL! };
	const update = (data: object) => page.request.post('/api/auth/update-user', { data, headers });
	await signUp(page, { name: 'Ada', email: uniqueEmail(), password });
	for (const name of ['', '   ', 'n'.repeat(256), 5, ['x', 'y'], { email: 'x' }, undefined]) {
		const res = await update({ name });
		expect(res.status(), JSON.stringify(name)).toBe(400);
		expect((await res.json()).code).toBe('INVALID_NAME');
	}
	expect((await update({ name: 'Ada', image: 'x' })).status()).toBe(400);
	expect((await update({ name: 'n'.repeat(255) })).status()).toBe(200);

	const signUpLong = await page.request.post('/api/auth/sign-up/email', {
		data: { name: 'n'.repeat(256), email: uniqueEmail(), password },
		headers
	});
	expect(signUpLong.status()).toBe(400);
});
