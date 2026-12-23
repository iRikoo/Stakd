import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi, createProjectUi } from './ui';

const password = 'Correct-horse-7';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });
const checklist = (page: Page) => page.getByTestId('first-steps');
const openStep = (page: Page) => checklist(page).locator('details[open] summary');

async function openBoard(page: Page) {
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

async function newUser(page: Page) {
	await signUp(page, { name: 'Newcomer', email: uniqueEmail(), password });
	await openBoard(page);
}

/** Adds an idea, moves it to Building and gives it a next step: all but the project. */
async function firstThree(page: Page) {
	await addIdeaUi(page, 'Podcast about maps');
	await column(page, 'Idea').getByRole('combobox').selectOption('building');
	const card = column(page, 'Building').getByRole('listitem');
	await card.getByRole('link', { name: 'Add a next step' }).click();
	await card.getByRole('textbox', { name: 'Next step' }).fill('Record a test');
	await card.getByRole('textbox', { name: 'Next step' }).press('Enter');
	await expect(card.getByText('Record a test')).toBeVisible();
}

test('the checklist ticks itself, says when it is finished and then goes away', async ({
	page
}) => {
	await newUser(page);
	await expect(checklist(page).getByText('0 of 4 done')).toBeVisible();
	await expect(openStep(page)).toContainText('Add an idea');

	await addIdeaUi(page, 'Podcast about maps');
	await expect(checklist(page).getByText('1 of 4 done')).toBeVisible();
	await expect(openStep(page)).toContainText('Move it to another stage');

	await column(page, 'Idea').getByRole('combobox').selectOption('building');
	await expect(checklist(page).getByText('2 of 4 done')).toBeVisible();
	await expect(openStep(page)).toContainText('Give it a next step');

	const card = column(page, 'Building').getByRole('listitem');
	await card.getByRole('link', { name: 'Add a next step' }).click();
	await card.getByRole('textbox', { name: 'Next step' }).fill('Record a test');
	await card.getByRole('textbox', { name: 'Next step' }).press('Enter');
	await expect(checklist(page).getByText('3 of 4 done')).toBeVisible();
	await expect(openStep(page)).toContainText('Put it in a project');

	// The last one happens on other pages.
	await createProjectUi(page, 'Audio');
	await openBoard(page);
	await card.getByRole('link', { name: 'Podcast about maps', exact: true }).click();
	await page.getByLabel('Project', { exact: true }).selectOption({ label: 'Audio' });
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByText('Saved.')).toBeVisible();

	// Hovering loads the board ahead of time, which must not use up the last message.
	const back = page.getByRole('link', { name: 'Back to ideas' });
	const preloaded = page.waitForResponse((r) => r.url().includes('/app/__data.json'));
	await back.hover();
	await preloaded;
	await page.reload();
	await page.waitForLoadState('networkidle');
	await back.click();
	await expect(checklist(page).getByRole('heading', { name: "You're set" })).toBeVisible();

	await openBoard(page);
	await expect(page.getByRole('heading', { name: 'Board' })).toBeVisible();
	await expect(checklist(page)).toHaveCount(0);
});

test('any step left can be opened, one at a time', async ({ page }) => {
	await newUser(page);
	await checklist(page).getByText('Put it in a project').click();
	await expect(openStep(page)).toHaveCount(1);
	await expect(openStep(page)).toContainText('Put it in a project');
	await expect(checklist(page).getByRole('link', { name: 'Go to Projects' })).toBeVisible();

	// Doing a step opens the first one left.
	await addIdeaUi(page, 'Podcast about maps');
	await expect(openStep(page)).toHaveCount(1);
	await expect(openStep(page)).toContainText('Move it to another stage');
});

test('hide the checklist and bring it back from the guide', async ({ page }) => {
	await newUser(page);
	await checklist(page).getByRole('button', { name: 'Hide this' }).click();
	await expect(checklist(page)).toBeHidden();
	await openBoard(page);
	await expect(checklist(page)).toHaveCount(0);

	await page.getByRole('banner').getByRole('link', { name: 'Guide', exact: true }).click();
	await expect(page).toHaveURL(/\/app\/guide$/);
	await expect(page.getByRole('heading', { name: 'How StackNote works' })).toBeVisible();
	await page.getByRole('button', { name: 'Try it on my board' }).click();
	await expect(page).toHaveURL(/\/app$/);
	await expect(checklist(page)).toBeVisible();

	await page.goto('/app/guide');
	await expect(page.getByRole('button', { name: 'Try it on my board' })).toHaveCount(0);
});

test('someone who has done it all never sees the checklist', async ({ page, context }) => {
	await newUser(page);
	await firstThree(page);
	const project = await createProjectUi(page, 'Audio');
	await page.goto(`/app/projects/${project}`);
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'Theme tune');

	await context.clearCookies({ name: 'guide' });
	await openBoard(page);
	await expect(page.getByRole('link', { name: 'Theme tune', exact: true })).toBeVisible();
	await expect(checklist(page)).toHaveCount(0);
	await page.goto('/app/guide');
	await expect(page.getByRole('button', { name: 'Try it on my board' })).toHaveCount(0);
});

test('a search leaves the checklist out', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Podcast about maps');
	await page.goto('/app?q=podcast');
	await expect(page.getByRole('link', { name: 'Podcast about maps', exact: true })).toBeVisible();
	await expect(checklist(page)).toHaveCount(0);
	await openBoard(page);
	await expect(checklist(page)).toBeVisible();
});

test('the guide links jump to their topic', async ({ page }) => {
	await newUser(page);
	await page.goto('/app/guide');
	await page.waitForLoadState('networkidle');
	const topics = page.getByRole('navigation', { name: 'On this page' });
	for (const name of ['Capture', 'Move forward', 'Decide what’s next', 'Find things']) {
		await topics.getByRole('link', { name }).click();
		await expect(page.getByRole('heading', { name, exact: true })).toBeInViewport();
	}
});

test('the checklist works without JavaScript', async ({ browser, baseURL }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
	const page = await context.newPage();
	await signUp(page, { name: 'No Script', email: uniqueEmail(), password });
	await page.goto('/app');
	await expect(openStep(page)).toContainText('Add an idea');
	await page.getByRole('button', { name: 'Hide this' }).click();
	await expect(page).toHaveURL(/\/app$/);
	await expect(checklist(page)).toHaveCount(0);
	await page.goto('/app/guide');
	await page.getByRole('button', { name: 'Try it on my board' }).click();
	await expect(page).toHaveURL(/\/app$/);
	await expect(checklist(page)).toBeVisible();
	await context.close();
});
