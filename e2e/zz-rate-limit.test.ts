import { expect, test } from '@playwright/test';
import { uniqueClientIp, uniqueEmail } from './helpers';

// Named zz-* so it sorts (and, with workers: 1, runs) after every other file.
// It uses its own client address, so the sign-in window it spends belongs to
// that address alone and cannot fail other tests; that window is left spent
// (it expires 10 s after the last allowed attempt).
test.describe('rate limit', () => {
	test.describe.configure({ mode: 'serial' });

	test('rate limit shows friendly message', async ({ page, context }) => {
		await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
		await page.goto('/login');
		await page.getByLabel('Email').fill(uniqueEmail());
		await page.getByLabel('Password').fill('wrong-password-1');
		// The limit is 3 per 10 s window, but the window's timing can shift, so keep trying
		// (up to 8 times) until a 429 shows up.
		const statuses: number[] = [];
		for (let i = 0; i < 8 && !statuses.includes(429); i++) {
			const [res] = await Promise.all([
				page.waitForResponse('**/api/auth/sign-in/email'),
				page.getByRole('button', { name: 'Sign in', exact: true }).click()
			]);
			statuses.push(res.status());
		}
		expect(statuses).toContain(429);
		await expect(page.getByRole('alert')).toHaveText('Too many attempts. Try again in a minute.');
		await expect(page).toHaveURL(/\/login$/);
	});
});
