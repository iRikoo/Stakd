import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi, createProjectUi } from './ui';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });
const cards = (page: Page, name: string) => column(page, name).locator('[data-card]');
const titles = (page: Page, name: string) =>
	cards(page, name).locator('a[href^="/app/ideas/"].block');
const line = (page: Page) => page.getByTestId('drop-line');

/** A new account with these ideas, added in order, so the last one is on top. */
async function start(page: Page, ...ideas: string[]) {
	await signUp(page, { name: 'Sorter', email: uniqueEmail(), password: 'Correct-horse-7' });
	// The Get started checklist would push the board below the fold, out of the mouse's reach.
	await page.context().addCookies([{ name: 'guide', value: 'seen', url: 'http://localhost:5173' }]);
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	for (const idea of ideas) await addIdeaUi(page, idea);
}

async function reload(page: Page) {
	await page.reload();
	await page.waitForLoadState('networkidle');
}

/** Picks a card up and holds it over the top or bottom part of another one. */
async function dragOver(page: Page, title: string, target: string, part: 'top' | 'bottom') {
	const card = (t: string) =>
		page.locator('[data-card]').filter({ has: page.getByRole('link', { name: t, exact: true }) });
	// Hovering waits for the cards to stop gliding to their places.
	await card(target).hover();
	await card(title).hover({ position: { x: 5, y: 5 } });
	await page.mouse.down();
	// Measured last, because hovering can scroll the page.
	const to = (await card(target).boundingBox())!;
	const y = part === 'top' ? to.y + 6 : to.y + to.height - 6;
	await page.mouse.move(to.x + 60, y, { steps: 8 });
}

async function choose(page: Page, title: string, item: string) {
	await page.getByRole('button', { name: `Move ${title},` }).click();
	await page.getByRole('button', { name: item, exact: true }).click();
}

test('drag a card up and down in its column', async ({ page }) => {
	await start(page, 'Low', 'Middle', 'High');
	await expect(titles(page, 'Idea')).toHaveText(['High', 'Middle', 'Low']);

	await dragOver(page, 'Low', 'High', 'top');
	await expect(line(page)).toBeVisible();
	await page.mouse.up();
	await expect(titles(page, 'Idea')).toHaveText(['Low', 'High', 'Middle']);
	await expect(line(page)).toHaveCount(0);

	await dragOver(page, 'Low', 'High', 'bottom');
	await page.mouse.up();
	await expect(titles(page, 'Idea')).toHaveText(['High', 'Low', 'Middle']);
	await reload(page);
	await expect(titles(page, 'Idea')).toHaveText(['High', 'Low', 'Middle']);
});

test('no line and nothing sent where the card already is', async ({ page }) => {
	await start(page, 'Low', 'High');
	let posts = 0;
	page.on('request', (r) => {
		if (r.method() === 'POST') posts++;
	});
	await dragOver(page, 'High', 'Low', 'top');
	await expect(line(page)).toHaveCount(0);
	await page.mouse.up();
	await expect(titles(page, 'Idea')).toHaveText(['High', 'Low']);
	expect(posts).toBe(0);
});

test('drop a card at a place in another column', async ({ page }) => {
	await start(page, 'New', 'Old plan', 'Newer plan');
	for (const t of ['Old plan', 'Newer plan']) {
		await page
			.locator('[data-card]')
			.filter({ hasText: t })
			.getByRole('combobox')
			.selectOption('planned');
		await expect(column(page, 'Planned').getByText(t)).toBeVisible();
	}
	// The one moved last is on top. Wait for the cards to settle before measuring them.
	await expect(titles(page, 'Planned')).toHaveText(['Newer plan', 'Old plan']);
	await reload(page);
	await dragOver(page, 'New', 'Old plan', 'top');
	await page.mouse.up();
	await expect(titles(page, 'Planned')).toHaveText(['Newer plan', 'New', 'Old plan']);
	await reload(page);
	await expect(titles(page, 'Planned')).toHaveText(['Newer plan', 'New', 'Old plan']);
});

test('the card menu moves a card, with the keyboard too', async ({ page }) => {
	await start(page, 'Low', 'Middle', 'High');
	await choose(page, 'Low', 'Move up');
	await expect(titles(page, 'Idea')).toHaveText(['High', 'Low', 'Middle']);
	await choose(page, 'High', 'Move down');
	await expect(titles(page, 'Idea')).toHaveText(['Low', 'High', 'Middle']);

	const button = page.getByRole('button', { name: 'Move Middle, 3 of 3' });
	await button.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('button', { name: 'Move down', exact: true })).toBeDisabled();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Move to top', exact: true })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(titles(page, 'Idea')).toHaveText(['Middle', 'Low', 'High']);
	await expect(page.getByRole('button', { name: 'Move Middle, 1 of 3' })).toBeFocused();

	await page.keyboard.press('Enter');
	await expect(page.getByRole('button', { name: 'Move to top', exact: true })).toBeDisabled();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('button', { name: 'Move to top', exact: true })).toBeHidden();
});

test('a lone card has no menu', async ({ page }) => {
	await start(page, 'Only one');
	await expect(cards(page, 'Idea')).toHaveCount(1);
	await expect(page.getByRole('button', { name: /^Move Only one/ })).toHaveCount(0);
});

test('a project board and the list share the order', async ({ page }) => {
	await start(page);
	const id = await createProjectUi(page, 'Garden');
	await page.goto(`/app/projects/${id}`);
	await page.waitForLoadState('networkidle');
	for (const t of ['Low', 'High']) await addIdeaUi(page, t);
	await choose(page, 'Low', 'Move to top');
	await expect(titles(page, 'Idea')).toHaveText(['Low', 'High']);

	await page.goto('/app');
	await expect(titles(page, 'Idea')).toHaveText(['Low', 'High']);

	await page.goto('/app/list');
	await page.waitForLoadState('networkidle');
	const rows = page.getByRole('main').getByRole('listitem').getByRole('link');
	await expect(rows).toHaveText(['High', 'Low']);
	await page.getByLabel('Sort', { exact: true }).selectOption('priority');
	await expect(page).toHaveURL(/sort=priority/);
	await expect(rows).toHaveText(['Low', 'High']);
});

test.describe('on a phone', () => {
	test.use({ viewport: { width: 375, height: 700 }, hasTouch: true });
	test('the menu of the last card stays on screen', async ({ page }) => {
		await start(page, 'Low', 'Middle', 'High');
		await page.getByRole('button', { name: 'Move Low,' }).tap();
		const item = page.getByRole('button', { name: 'Move to top', exact: true });
		await expect(item).toBeInViewport({ ratio: 1 });
		await expect(page.getByRole('button', { name: 'Move down', exact: true })).toBeInViewport({
			ratio: 1
		});
		await item.tap();
		await expect(titles(page, 'Idea')).toHaveText(['Low', 'High', 'Middle']);
	});
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('the card menu still works', async ({ page }) => {
		await signUp(page, { name: 'Plain', email: uniqueEmail(), password: 'Correct-horse-7' });
		await page.goto('/app');
		for (const t of ['Low', 'High']) {
			await page.getByPlaceholder('Add an idea…').fill(t);
			await page.getByPlaceholder('Add an idea…').press('Enter');
			await expect(page.getByRole('link', { name: t, exact: true })).toBeVisible();
		}
		await choose(page, 'Low', 'Move to top');
		await expect(page).toHaveURL(/\/app$/);
		await expect(titles(page, 'Idea')).toHaveText(['Low', 'High']);
	});
});
