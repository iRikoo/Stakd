import { expect, test, type Page } from '@playwright/test';
import { backdateIdea } from './db';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

async function newUser(page: Page) {
	await signUp(page, { name: 'Stepper', email: uniqueEmail(), password: 'correct-horse-battery' });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

/** Adds an idea, moves it to a stage and returns its id. */
async function addAt(page: Page, title: string, stage: string, column_: string): Promise<string> {
	await addIdeaUi(page, title);
	await column(page, 'Idea').getByRole('combobox').selectOption(stage);
	const link = column(page, column_).getByRole('link', { name: title, exact: true });
	await expect(link).toBeVisible();
	return (await link.getAttribute('href'))!.split('/').pop()!;
}

test('add a next step on the card, tick it off and add the following one', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Quiet by default');
	await expect(page.getByText('Add a next step')).toHaveCount(0);

	await column(page, 'Idea').getByRole('combobox').selectOption('building');
	const card = column(page, 'Building').getByRole('listitem');
	await card.getByRole('link', { name: 'Add a next step' }).click();
	const input = card.getByRole('textbox', { name: 'Next step' });
	await expect(input).toBeFocused();
	await input.fill('Sketch the login screen');
	await input.press('Enter');
	await expect(card.getByText('Sketch the login screen')).toBeVisible();

	await card.getByRole('button', { name: 'Mark next step done' }).click();
	await expect(card.getByPlaceholder("What's next?")).toBeFocused();
	await card.getByPlaceholder("What's next?").fill('Write the copy');
	await card.getByRole('button', { name: 'Save' }).click();
	await expect(card.getByText('Write the copy')).toBeVisible();

	await page.reload();
	await expect(card.getByText('Write the copy')).toBeVisible();
	await expect(card.getByText('Sketch the login screen')).toHaveCount(0);
});

test('escape leaves the next step as it was', async ({ page }) => {
	await newUser(page);
	await addAt(page, 'Keep me', 'planned', 'Planned');
	const card = column(page, 'Planned').getByRole('listitem');
	await card.getByRole('link', { name: 'Add a next step' }).click();
	await card.getByRole('textbox', { name: 'Next step' }).fill('Never saved');
	await page.keyboard.press('Escape');
	await expect(card.getByRole('link', { name: 'Add a next step' })).toBeVisible();
});

test('the edit page sets the next step and search finds it', async ({ page }) => {
	await newUser(page);
	const id = await addAt(page, 'Garden', 'planned', 'Planned');
	await page.goto(`/app/ideas/${id}`);
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Next step').fill('Order seeds');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('status')).toHaveText('Saved.');
	await page.goto('/app?q=seeds');
	await expect(page.getByRole('link', { name: 'Garden', exact: true })).toBeVisible();
});

test('quiet ideas show under the board and can be parked', async ({ page }) => {
	await newUser(page);
	const old = await addAt(page, 'Forgotten', 'building', 'Building');
	await addAt(page, 'Fresh', 'planned', 'Planned');
	const section = column(page, 'Pick up again');
	await expect(section).toHaveCount(0);

	await backdateIdea(old, 12);
	await page.goto('/app?q=forgotten');
	await expect(column(page, 'Building').getByText('Forgotten')).toBeVisible();
	await expect(section).toHaveCount(0);

	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await expect(section.getByRole('listitem')).toHaveCount(1);
	await expect(section.getByText('Building · Quiet for 12 days')).toBeVisible();
	await section.getByRole('button', { name: 'Park it: Forgotten' }).click();
	await expect(column(page, 'Parked').getByText('Forgotten')).toBeVisible();
	await expect(section).toHaveCount(0);
});

test("another user's idea can't be given a next step", async ({ page, browser }) => {
	await newUser(page);
	const id = await addAt(page, 'Mine', 'planned', 'Planned');
	const other = await browser.newContext({
		extraHTTPHeaders: { 'x-forwarded-for': uniqueClientIp() }
	});
	const intruder = await other.newPage();
	await newUser(intruder);
	const res = await intruder.request.post('/app?/nextStep', {
		form: { id, nextStep: 'Hacked' },
		headers: { origin: 'http://localhost:5173' }
	});
	expect(res.status()).toBe(404);
	await other.close();
	await page.reload();
	await expect(page.getByText('Hacked')).toHaveCount(0);
});

test.describe('no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('ticking off works, and the add link opens the edit page', async ({ page }) => {
		await signUp(page, { name: 'Plain', email: uniqueEmail(), password: 'correct-horse-battery' });
		await page.goto('/app');
		await page.getByPlaceholder('Add an idea…').fill('Plain idea');
		await page.getByPlaceholder('Add an idea…').press('Enter');
		await page.getByRole('link', { name: 'Plain idea' }).click();
		await page.getByLabel('Next step').fill('Do the thing');
		await page.getByLabel('Stage').selectOption('planned');
		await page.getByRole('button', { name: 'Save changes' }).click();
		await page.goto('/app');
		await page.getByRole('button', { name: 'Mark next step done' }).click();
		await page.getByRole('link', { name: 'Add a next step' }).click();
		await expect(page).toHaveURL(/\/app\/ideas\/.+#nextStep$/);
	});
});
