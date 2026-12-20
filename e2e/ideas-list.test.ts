import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function newUser(page: import('@playwright/test').Page) {
	await signUp(page, { name: 'Lister', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

test('empty state', async ({ page }) => {
	await newUser(page);
	await expect(page.getByText('No ideas yet. Add your first one above.')).toBeVisible();
});

test('quick-add', async ({ page }) => {
	await newUser(page);
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill('Pocket garden planner');
	await input.press('Enter');
	const row = page.getByRole('listitem').first();
	await expect(row.getByRole('link', { name: 'Pocket garden planner' })).toBeVisible();
	await expect(row.getByText('Inbox')).toBeVisible();
	await expect(row.getByRole('combobox')).toHaveValue('idea');
	await expect(input).toHaveValue('');
	await expect(input).toBeFocused();
});

test('empty title', async ({ page }) => {
	await newUser(page);
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill('   ');
	await input.press('Enter');
	await expect(page.getByRole('alert').filter({ hasText: 'Enter a title.' })).toBeVisible();
	await expect(page.getByRole('listitem')).toHaveCount(0);
	await expect(page.getByText('No ideas yet. Add your first one above.')).toBeVisible();
});

test('newest first', async ({ page }) => {
	await newUser(page);
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill('Idea A');
	await input.press('Enter');
	await expect(page.getByRole('listitem')).toHaveCount(1);
	await page.waitForTimeout(1100);
	await input.fill('Idea B');
	await input.press('Enter');
	await expect(page.getByRole('listitem')).toHaveCount(2);
	await expect(page.getByRole('listitem').first()).toContainText('Idea B');
});

test('stage change persists', async ({ page }) => {
	await newUser(page);
	await page.route(/\/app\?\/stage/, async (route) => {
		await new Promise((r) => setTimeout(r, 400));
		await route.continue();
	});
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill('Stage me');
	await input.press('Enter');
	const select = page.getByRole('listitem').first().getByRole('combobox');
	await select.selectOption('building');
	await expect(select).toBeDisabled();
	await expect(select).toBeEnabled();
	await page.reload();
	await expect(page.getByRole('listitem').first().getByRole('combobox')).toHaveValue('building');
});

test.describe('no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('no-JS quick-add', async ({ page }) => {
		await newUser(page);
		const input = page.getByPlaceholder('Add an idea…');
		await input.fill('Works without scripts');
		await input.press('Enter');
		await expect(page).toHaveURL(/\/app$/);
		await expect(
			page.getByRole('listitem').first().getByRole('link', { name: 'Works without scripts' })
		).toBeVisible();
	});
});
