import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

async function newUser(page: Page) {
	await signUp(page, { name: 'Extra', email: uniqueEmail(), password: 'correct-horse-battery' });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

test('surprise me picks an unstarted idea and can start it', async ({ page }) => {
	await newUser(page);
	const button = page.getByRole('button', { name: 'Surprise me' });
	await expect(button).toHaveCount(0);
	await addIdeaUi(page, 'Already going');
	await column(page, 'Idea').getByRole('combobox').selectOption('building');
	await expect(button).toHaveCount(0);
	await addIdeaUi(page, 'Kite');
	await addIdeaUi(page, 'Lamp');

	await button.click();
	const dialog = page.getByRole('dialog');
	const title = dialog.getByRole('link');
	const first = (await title.innerText()).trim();
	expect(['Kite', 'Lamp']).toContain(first);
	const second = first === 'Kite' ? 'Lamp' : 'Kite';
	await dialog.getByRole('button', { name: 'Another one' }).click();
	await expect(title).toHaveText(second);

	await dialog.getByRole('button', { name: 'Start exploring' }).click();
	await expect(dialog).toBeHidden();
	await expect(column(page, 'Exploring').getByText(second)).toBeVisible();

	// One left: there is nothing else to offer.
	await button.click();
	await expect(title).toHaveText(first);
	await expect(dialog.getByRole('button', { name: 'Another one' })).toHaveCount(0);
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(column(page, 'Idea').getByText(first)).toBeVisible();
});

test('the edit page shows where an idea has been', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Traveller');
	await column(page, 'Idea').getByRole('combobox').selectOption('planned');
	await column(page, 'Planned').getByRole('link', { name: 'Traveller' }).click();
	const items = page.getByRole('region', { name: 'History' }).getByRole('listitem');
	await expect(items).toHaveCount(2);
	await expect(items.nth(0)).toContainText('Idea');
	await expect(items.nth(1)).toContainText('Planned');
	await expect(items.nth(1)).toContainText('less than a day so far');

	await page.getByLabel('Stage').selectOption('shipped');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(items).toHaveCount(3);
	await expect(items.nth(2)).toContainText('Shipped');
	await expect(items.nth(2)).not.toContainText('so far');
});
