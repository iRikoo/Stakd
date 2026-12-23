import { expect, type Page, password, signUp, test, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

/** Signs up with two ideas, `First` and `Second`, and opens a page. */
async function start(page: Page, path = '/app') {
	await signUp(page, { name: 'Leaver', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'First');
	await addIdeaUi(page, 'Second');
	await page.goto(path);
	await page.waitForLoadState('networkidle');
}

/** Holds back every save from now on. Call the result to let them through and wait for the end. */
async function holdSaves(page: Page) {
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route(/\?\/\w+/, async (route) => {
		await held;
		await route.continue();
	});
	return async () => {
		const saved = page.waitForResponse((r) => r.request().method() === 'POST');
		const refreshed = page.waitForResponse((r) => r.url().includes('__data.json'));
		release();
		await saved;
		await refreshed;
		// Long enough for a move to another page to show.
		await page.waitForTimeout(500);
	};
}

const nav = (page: Page, name: string) =>
	page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name });

const card = (page: Page, title: string) =>
	page.getByTestId('board-strip').getByRole('listitem').filter({ hasText: title });

/** Only an idea being worked on offers a next step on its card. */
async function startBuilding(page: Page) {
	await page.goto('/app/inbox');
	await page.waitForLoadState('networkidle');
	const row = page.getByRole('listitem').filter({ hasText: 'First' });
	await row.getByLabel('Stage').selectOption('building');
	await expect(row.getByLabel('Stage')).toBeEnabled();
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

async function addStep(page: Page) {
	await card(page, 'First').getByRole('link', { name: 'Add a next step' }).click();
	await page.getByRole('textbox', { name: 'Next step' }).fill('Draw it');
	await page.getByRole('button', { name: 'Save', exact: true }).click();
}

const forms: { name: string; path?: string; before?: typeof addStep; save: typeof addStep }[] = [
	{
		name: 'adding an idea',
		save: async (page) => {
			await page.getByPlaceholder('Add an idea…').fill('Third');
			await page.getByPlaceholder('Add an idea…').press('Enter');
		}
	},
	{
		name: 'changing a stage',
		path: '/app/inbox',
		save: async (page) => {
			await page.getByLabel('Stage').first().selectOption('planned');
		}
	},
	{
		name: 'moving a card from its menu',
		save: async (page) => {
			await page.getByRole('button', { name: /^Move .*, 2 of 2$/ }).click();
			await page.getByRole('button', { name: 'Move to top' }).click();
		}
	},
	{
		name: 'dragging a card',
		save: (page) =>
			card(page, 'First').dragTo(
				page
					.locator('[data-column]')
					.filter({ has: page.getByRole('heading', { name: 'Building' }) })
			)
	},
	{ name: 'adding a next step', before: startBuilding, save: addStep },
	{
		name: 'ticking a next step',
		before: async (page) => {
			await startBuilding(page);
			await addStep(page);
			await expect(card(page, 'First').getByText('Draw it')).toBeVisible();
		},
		save: (page) => page.getByRole('button', { name: 'Mark next step done' }).click()
	},
	{
		name: 'starting a surprise idea',
		save: async (page) => {
			await page.getByRole('button', { name: 'Surprise me' }).click();
			await page.getByRole('button', { name: 'Start exploring' }).click();
		}
	},
	{
		name: 'creating a project',
		path: '/app/projects',
		save: async (page) => {
			await page.getByPlaceholder('New project name').fill('Garden');
			await page.getByRole('button', { name: 'Create', exact: true }).click();
		}
	}
];

for (const { name, path, before, save } of forms) {
	test(`leaving while ${name} is saving stays on the new page`, async ({ page }) => {
		await start(page, path);
		await before?.(page);
		const finish = await holdSaves(page);
		await save(page);
		await nav(page, 'Shipped').click();
		await expect(page).toHaveURL('/app/shipped');
		await finish();
		await expect(page).toHaveURL('/app/shipped');
	});
}

test('leaving while an idea is saving stays on the board and updates it', async ({ page }) => {
	await start(page);
	await page.getByRole('link', { name: 'First', exact: true }).click();
	await expect(page).toHaveURL(/\/app\/ideas\//);
	await page.waitForLoadState('networkidle');
	const finish = await holdSaves(page);
	await page.getByLabel('Title').fill('Renamed');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await page.getByRole('link', { name: 'Back to ideas' }).click();
	await expect(card(page, 'First')).toBeVisible();
	await finish();
	await expect(page).toHaveURL('/app');
	await expect(card(page, 'Renamed')).toBeVisible();
});

test('leaving while another idea is saving does not call the new one saved', async ({ page }) => {
	await start(page);
	await page.getByRole('link', { name: 'First', exact: true }).click();
	await expect(page.getByLabel('Title')).toHaveValue('First');
	await page.waitForLoadState('networkidle');
	const finish = await holdSaves(page);
	await page.getByRole('button', { name: 'Save changes' }).click();
	await page.getByRole('link', { name: 'Back to ideas' }).click();
	await page.getByRole('link', { name: 'Second', exact: true }).click();
	await expect(page.getByLabel('Title')).toHaveValue('Second');
	await finish();
	await expect(page.getByLabel('Title')).toHaveValue('Second');
	await expect(page.getByText('Saved.')).toHaveCount(0);
});

test('searching while an idea is being added keeps the search', async ({ page }) => {
	await start(page, '/app/inbox');
	const finish = await holdSaves(page);
	await page.getByPlaceholder('Add an idea…').fill('Third');
	await page.getByPlaceholder('Add an idea…').press('Enter');
	const search = page.getByRole('searchbox', { name: 'Search ideas' });
	await search.fill('Second');
	await search.press('Enter');
	await expect(page).toHaveURL('/app/inbox?q=Second');
	await finish();
	await expect(page).toHaveURL('/app/inbox?q=Second');
});

test('leaving while a save fails goes back to show why', async ({ page }) => {
	await start(page);
	await page.getByRole('link', { name: 'First', exact: true }).click();
	await expect(page).toHaveURL(/\/app\/ideas\//);
	await page.waitForLoadState('networkidle');
	const finish = await holdSaves(page);
	await page.getByLabel('Title').fill('   ');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await page.getByRole('link', { name: 'Back to ideas' }).click();
	await expect(page).toHaveURL('/app');
	await finish();
	await expect(page).toHaveURL(/\/app\/ideas\//);
	await expect(page.getByRole('alert').filter({ hasText: 'Enter a title.' })).toBeVisible();
});
