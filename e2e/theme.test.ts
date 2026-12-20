import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

test('toggle persists', async ({ page }) => {
	await signUp(page, { name: 'Themer', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await page.getByRole('button', { name: /Switch to (dark|light) theme/ }).click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', /^notes-(light|dark)$/);
	const theme = await page.locator('html').getAttribute('data-theme');
	await page.reload();
	await page.waitForLoadState('networkidle');
	await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
	const res = await page.request.get('/app');
	expect(await res.text()).toContain(`data-theme="${theme}"`);
});

test('native post', async ({ page, request, baseURL }) => {
	const origin = new URL(baseURL!).origin;
	const ok = await request.post('/theme', {
		form: { theme: 'dark' },
		headers: { origin, referer: origin + '/app/list' },
		maxRedirects: 0
	});
	expect(ok.status()).toBe(303);
	expect(ok.headers()['location']).toBe('/app/list');
	expect(ok.headers()['set-cookie']).toContain('theme=dark');

	const bad = await request.post('/theme', {
		form: { theme: 'blue' },
		headers: { origin, referer: origin + '/app' },
		maxRedirects: 0
	});
	expect(bad.status()).toBe(400);

	const foreign = await request.post('/theme', {
		form: { theme: 'dark' },
		headers: { origin, referer: 'http://evil.example/x' },
		maxRedirects: 0
	});
	expect(foreign.headers()['location']).toBe('/app');

	// SvelteKit's CSRF origin check is off under the dev server, so a cross-origin 403 can't be
	// asserted here; /theme is a plain +server.ts POST and keeps the check in production.
});
