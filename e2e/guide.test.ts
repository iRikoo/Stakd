import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

test('welcome card shows once, guide stays in the navbar', async ({ page }) => {
	await signUp(page, { name: 'Newcomer', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');

	const card = page.getByTestId('welcome-guide');
	await expect(card).toBeVisible();
	await card.getByRole('button', { name: 'Got it' }).click();
	await expect(card).toBeHidden();

	await page.reload();
	await expect(page.getByTestId('welcome-guide')).toHaveCount(0);

	await page.getByRole('banner').getByRole('link', { name: 'Guide', exact: true }).click();
	await expect(page).toHaveURL(/\/app\/guide$/);
	await expect(page.getByRole('heading', { name: 'How StackNote works' })).toBeVisible();
});

test('dismiss works without JavaScript', async ({ browser, baseURL }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
	const page = await context.newPage();
	await signUp(page, { name: 'No Script', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.getByRole('button', { name: 'Got it' }).click();
	await expect(page).toHaveURL(/\/app$/);
	await expect(page.getByTestId('welcome-guide')).toHaveCount(0);
	await context.close();
});
