import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

async function newUser(page: Page) {
	await signUp(page, { name: 'Shipper', email: uniqueEmail(), password: 'correct-horse-battery' });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

async function ship(page: Page, title: string) {
	await addIdeaUi(page, title);
	await column(page, 'Idea').getByRole('combobox').selectOption('shipped');
	await expect(column(page, 'Shipped').getByRole('link', { name: title })).toBeVisible();
}

test('an idea lands on the Shipped page when it ships, and leaves when it moves back', async ({
	page
}) => {
	await newUser(page);
	const nav = page.getByRole('navigation', { name: 'Main' });
	await nav.getByRole('link', { name: 'Shipped' }).click();
	await expect(page.getByText('Nothing shipped yet.')).toBeVisible();

	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await ship(page, 'Tiny game');
	await nav.getByRole('link', { name: 'Shipped' }).click();
	await expect(page.getByText('1 idea out in the world.')).toBeVisible();
	const card = page.getByRole('listitem').filter({ hasText: 'Tiny game' });
	await expect(card.getByText('Same day')).toBeVisible();
	await expect(nav.getByRole('link', { name: 'Shipped' })).toHaveAttribute('aria-current', 'page');

	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await column(page, 'Shipped').getByRole('combobox').selectOption('building');
	await expect(column(page, 'Building').getByRole('listitem')).toHaveCount(1);
	await page.goto('/app/shipped');
	await expect(page.getByText('Nothing shipped yet.')).toBeVisible();
});

test('a link is checked, saved and shown', async ({ page }) => {
	await newUser(page);
	await ship(page, 'Tiny game');
	await page.goto('/app/shipped');
	await page.waitForLoadState('networkidle');
	await page.getByRole('link', { name: 'Add a link to Tiny game' }).click();
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Link', { exact: true }).fill('javascript:alert(1)');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('alert')).toContainText('Enter a web address');
	await expect(page.getByLabel('Link', { exact: true })).toHaveValue('javascript:alert(1)');

	await page.getByLabel('Link', { exact: true }).fill('www.example.com/game');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('status')).toHaveText('Saved.');
	await page.goto('/app/shipped');
	const visit = page.getByRole('link', { name: 'Visit Tiny game' });
	await expect(visit).toHaveText('example.com');
	await expect(visit).toHaveAttribute('href', 'https://www.example.com/game');
	await expect(visit).toHaveAttribute('rel', /noopener/);
});

test('search looks through shipped ideas only', async ({ page }) => {
	await newUser(page);
	await ship(page, 'Garden game');
	await ship(page, 'Bike map');
	await addIdeaUi(page, 'Garden planner');
	await page.goto('/app/shipped');
	await page.waitForLoadState('networkidle');
	const search = page.getByRole('searchbox', { name: 'Search ideas' });
	await search.fill('garden');
	await search.press('Enter');
	await expect(page).toHaveURL(/\/app\/shipped\?q=garden/);
	await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1);
	await expect(page.getByRole('link', { name: 'Garden game', exact: true })).toBeVisible();
});
