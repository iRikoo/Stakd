import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function newUser(page: Page) {
	await signUp(page, { name: 'Boarder', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

test('six columns', async ({ page }) => {
	await newUser(page);
	await expect(page.getByRole('heading', { name: 'Board', exact: true })).toBeVisible();
	await expect(page.getByRole('region')).toHaveCount(6);
	for (const name of ['Idea', 'Exploring', 'Planned', 'Building', 'Shipped', 'Parked']) {
		await expect(column(page, name)).toBeVisible();
	}
	await expect(column(page, 'Idea').getByText('Nothing here')).toBeVisible();
});

test('quick-add lands in Idea', async ({ page }) => {
	await newUser(page);
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill('Pocket garden planner');
	await input.press('Enter');
	const card = column(page, 'Idea').getByRole('listitem').first();
	await expect(card.getByRole('link', { name: 'Pocket garden planner' })).toBeVisible();
	await expect(card.getByText('Inbox')).toBeVisible();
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
});

test('stage change moves card', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Move me');
	await column(page, 'Idea').getByRole('combobox').selectOption('planned');
	const planned = column(page, 'Planned');
	await expect(planned.getByRole('link', { name: 'Move me' })).toBeVisible();
	await expect(page.getByTestId('count-planned')).toHaveText('1');
	await expect(page.getByTestId('count-idea')).toHaveText('0');
});

test('search filters columns', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Garden');
	await addIdeaUi(page, 'Bike');
	const search = page.getByRole('searchbox', { name: 'Search ideas' });
	await search.fill('gard');
	await search.press('Enter');
	await expect(page).toHaveURL(/q=gard/);
	await expect(page.getByRole('link', { name: 'Garden' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Bike' })).toHaveCount(0);
	await page.getByRole('link', { name: 'Clear' }).click();
	await expect(page).not.toHaveURL(/q=/);
	await expect(page.getByRole('link', { name: 'Garden' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Bike' })).toBeVisible();
});

test.describe('phone', () => {
	test.use({ viewport: { width: 375, height: 812 } });
	test('only the board strip scrolls sideways', async ({ page }) => {
		await newUser(page);
		await addIdeaUi(page, 'Phone idea');
		const widths = await page.evaluate(() => ({
			doc: document.documentElement.scrollWidth,
			strip: (() => {
				const el = document.querySelector('[data-testid="board-strip"]')!;
				return { scroll: el.scrollWidth, client: el.clientWidth };
			})()
		}));
		expect(widths.doc).toBeLessThanOrEqual(375);
		expect(widths.strip.scroll).toBeGreaterThan(widths.strip.client);
	});
});
