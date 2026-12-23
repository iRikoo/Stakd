import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

const password = 'Correct-horse-7';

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
	await expect(page.getByTestId('board-strip').getByRole('listitem')).toHaveCount(0);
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
		// The root clips overflow, so scrollWidth alone can't fail: check the header controls fit.
		const account = await page.locator('summary[aria-label^="Account:"]').boundingBox();
		expect(account!.x + account!.width).toBeLessThanOrEqual(375);
		const navFits = await page
			.getByRole('navigation', { name: 'Main' })
			.evaluate((el) => el.scrollWidth <= el.clientWidth);
		expect(navFits).toBe(true);
		const projects = page
			.getByRole('navigation', { name: 'Main' })
			.getByRole('link', { name: 'Projects' });
		await projects.scrollIntoViewIfNeeded();
		const box = await projects.boundingBox();
		expect(box!.x).toBeGreaterThanOrEqual(0);
		expect(box!.x + box!.width).toBeLessThanOrEqual(375);
		expect(widths.strip.scroll).toBeGreaterThan(widths.strip.client);
	});
});

test.describe('no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('native quick-add on a searched board keeps the query', async ({ page }) => {
		await signUp(page, { name: 'Plain', email: uniqueEmail(), password });
		await page.goto('/app?q=x');
		await page.getByPlaceholder('Add an idea…').fill('Plain x');
		await page.getByPlaceholder('Add an idea…').press('Enter');
		await expect(page).toHaveURL(/\/app\?q=x$/);
		await expect(page.getByRole('link', { name: 'Plain x' })).toBeVisible();
	});
});

test('summary line counts ideas by stage', async ({ page }) => {
	await newUser(page);
	const summary = page.getByTestId('board-summary');
	await expect(summary).toHaveText('0 ideas');
	await addIdeaUi(page, 'One');
	await expect(summary).toHaveText('1 idea');
	await addIdeaUi(page, 'Two');
	await column(page, 'Idea')
		.getByRole('listitem')
		.first()
		.getByRole('combobox')
		.selectOption('building');
	await expect(summary).toHaveText('2 ideas · 1 building');
	await column(page, 'Idea').getByRole('combobox').selectOption('shipped');
	await expect(summary).toHaveText('2 ideas · 1 building · 1 shipped');
});
