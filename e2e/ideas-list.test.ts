import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function newUser(page: import('@playwright/test').Page, path = '/app/list') {
	await signUp(page, { name: 'Lister', email: uniqueEmail(), password });
	await page.goto(path);
	await page.waitForLoadState('networkidle');
}

test('empty state', async ({ page }) => {
	await newUser(page);
	await expect(page.getByText('No ideas yet. Add one on the board.')).toBeVisible();
});

test('newest first', async ({ page }) => {
	await newUser(page, '/app');
	await addIdeaUi(page, 'Idea A');
	await page.waitForTimeout(1100);
	await addIdeaUi(page, 'Idea B');
	await page.goto('/app/list');
	await page.waitForLoadState('networkidle');
	await expect(page.getByRole('listitem')).toHaveCount(2);
	await expect(page.getByRole('listitem').first()).toContainText('Idea B');
});

test('stage change persists', async ({ page }) => {
	await newUser(page, '/app');
	await addIdeaUi(page, 'Stage me');
	await page.goto('/app/list');
	await page.waitForLoadState('networkidle');
	await page.route(/\/app\/list\?\/stage/, async (route) => {
		await new Promise((r) => setTimeout(r, 400));
		await route.continue();
	});
	const select = page.getByRole('listitem').first().getByRole('combobox');
	await select.selectOption('building');
	await expect(select).toBeDisabled();
	await expect(select).toBeEnabled();
	await page.reload();
	await expect(page.getByRole('listitem').first().getByRole('combobox')).toHaveValue('building');
});
