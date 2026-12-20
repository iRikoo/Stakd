import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function newUser(page: Page) {
	await signUp(page, { name: 'Searcher', email: uniqueEmail(), password });
}

const box = (page: Page) => page.getByRole('searchbox', { name: 'Search ideas' });

test('a search from Projects lands on the List', async ({ page }) => {
	await newUser(page);
	await page.goto('/app/projects');
	await page.waitForLoadState('networkidle');
	await box(page).fill('garden');
	await box(page).press('Enter');
	await expect(page).toHaveURL(/\/app\/list\?q=garden$/);
	await expect(box(page)).toHaveValue('garden');
});

test('a search on the List keeps its filters', async ({ page }) => {
	await newUser(page);
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'Garden');
	await page.goto('/app/list?stage=idea');
	await page.waitForLoadState('networkidle');
	await box(page).fill('gard');
	await box(page).press('Enter');
	await expect(page).toHaveURL(/stage=idea/);
	await expect(page).toHaveURL(/q=gard/);
	await expect(page.getByRole('listitem')).toHaveCount(1);
	await page.getByRole('link', { name: 'Clear', exact: true }).click();
	await expect(page).toHaveURL(/\/app\/list\?stage=idea$/);
});

test.describe('phone', () => {
	test.use({ viewport: { width: 375, height: 812 } });
	test('the search opens from the icon', async ({ page }) => {
		await newUser(page);
		await page.goto('/app');
		await page.waitForLoadState('networkidle');
		await expect(box(page)).toBeHidden();
		const toggle = page.getByRole('button', { name: 'Search', exact: true });
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await toggle.click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await expect(box(page)).toBeVisible();
		await expect(box(page)).toBeFocused();
		await box(page).fill('x');
		await box(page).press('Enter');
		await expect(page).toHaveURL(/\/app\?q=x$/);
	});
});

test('a duplicated query param still renders', async ({ page }) => {
	await newUser(page);
	const res = await page.goto('/app/list?stage=idea&stage=idea');
	expect(res!.status()).toBe(200);
	await page.waitForLoadState('networkidle');
	await expect(box(page)).toBeVisible();
	await box(page).fill('z');
	await box(page).press('Enter');
	await expect(page).toHaveURL(/\/app\/list\?stage=idea&q=z$/);
});

test.describe('phone with an active search', () => {
	test.use({ viewport: { width: 375, height: 812 } });
	test('the search row starts open', async ({ page }) => {
		await newUser(page);
		await page.goto('/app?q=x');
		await page.waitForLoadState('networkidle');
		await expect(box(page)).toBeVisible();
		await expect(box(page)).toHaveValue('x');
		await expect(page.getByRole('link', { name: 'Clear', exact: true })).toBeVisible();
		await page.getByRole('button', { name: 'Search', exact: true }).press('Space');
		await expect(box(page)).toBeHidden();
	});
});
