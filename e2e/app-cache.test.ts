import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

test('app pages are not cached', async ({ page }) => {
	await signUp(page, { name: 'Cache', email: uniqueEmail(), password });
	for (const path of ['/app', '/app/__data.json']) {
		const res = await page.request.get(path);
		expect(res.status(), path).toBe(200);
		const cc = res.headers()['cache-control'] ?? '';
		expect(cc, path).toContain('no-store');
		expect(cc, path).toContain('private');
	}
});

test('client navigation to app when signed out', async ({ page, context }) => {
	await signUp(page, { name: 'Nav', email: uniqueEmail(), password });
	await page.goto('/');
	const link = page.getByRole('link', { name: 'Open app' });
	await expect(link).toBeVisible();
	await context.clearCookies();
	const data = page.waitForResponse((r) => r.url().includes('/app/__data.json'));
	await link.click();
	await data;
	await expect(page).toHaveURL(/\/login\?redirectTo=%2Fapp$/);
});
