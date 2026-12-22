import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi, createProjectUi } from './ui';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function newUser(page: Page) {
	await signUp(page, { name: 'Filterer', email: uniqueEmail(), password });
}

const rows = (page: Page) => page.getByRole('listitem');

test('project, stage and sort filters narrow and survive a reload', async ({ page }) => {
	await newUser(page);
	const projectId = await createProjectUi(page, 'Garden');
	await page.goto(`/app/projects/${projectId}`);
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'In project');
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'Loose one');
	await page.waitForTimeout(1100);
	await addIdeaUi(page, 'Later one');
	await page.goto('/app/list');
	await page.waitForLoadState('networkidle');
	await expect(rows(page)).toHaveCount(3);

	await page.waitForLoadState('networkidle');
	await page.getByLabel('Project').selectOption('inbox');
	await expect(page).toHaveURL(/project=inbox/);
	await expect(rows(page)).toHaveCount(2);
	await page.reload();
	await page.waitForLoadState('networkidle');
	await expect(page.getByLabel('Project')).toHaveValue('inbox');
	await expect(rows(page)).toHaveCount(2);

	await page.waitForLoadState('networkidle');
	await page.getByLabel('Project').selectOption(projectId);
	await expect(rows(page)).toHaveCount(1);
	await expect(rows(page).first()).toContainText('In project');

	await page.waitForLoadState('networkidle');
	await page.getByLabel('Project').selectOption('');
	await expect(rows(page)).toHaveCount(3);
	await page.waitForLoadState('networkidle');
	await Promise.all([
		page.waitForResponse((r) => r.url().includes('/stage')),
		page
			.getByRole('listitem')
			.filter({ hasText: 'Loose one' })
			.getByRole('combobox')
			.selectOption('planned')
	]);
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Stage', { exact: true }).first().selectOption('planned');
	await expect(page).toHaveURL(/stage=planned/);
	await expect(rows(page)).toHaveCount(1);
	await expect(rows(page).first()).toContainText('Loose one');
	await page.reload();
	await page.waitForLoadState('networkidle');
	await expect(rows(page)).toHaveCount(1);

	await page.goto('/app/list?sort=updated');
	await page.waitForLoadState('networkidle');
	await expect(page.getByLabel('Sort')).toHaveValue('updated');
	await expect(rows(page).first()).toContainText('Loose one');
});

test('empty and no-match states', async ({ page }) => {
	await newUser(page);
	await page.goto('/app/list?q=zzz');
	await page.waitForLoadState('networkidle');
	await expect(page.getByText('No ideas match these filters.')).toBeVisible();
	await page.getByRole('link', { name: 'Clear filters' }).click();
	await expect(page).toHaveURL(/\/app\/list$/);
	await expect(page.getByText('No ideas yet. Add one on the board.')).toBeVisible();
});

test('another user’s project id is treated as unknown', async ({ page, browser }) => {
	await newUser(page);
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'Mine');
	const origin = new URL(page.url()).origin;
	const ctxB = await browser.newContext({
		baseURL: origin,
		extraHTTPHeaders: { 'x-forwarded-for': uniqueClientIp() }
	});
	const b = await ctxB.newPage();
	await signUp(b, { name: 'Other', email: uniqueEmail(), password });
	const foreignId = await createProjectUi(b, 'Theirs');
	await b.goto('/app');
	await b.waitForLoadState('networkidle');
	await addIdeaUi(b, 'Secret');
	await ctxB.close();

	await page.goto(`/app/list?project=${foreignId}`);
	await page.waitForLoadState('networkidle');
	await expect(page.getByLabel('Project')).toHaveValue('');
	await expect(rows(page)).toHaveCount(1);
	await expect(rows(page).first()).toContainText('Mine');
	await expect(page.getByText('Secret')).toHaveCount(0);
});

test.describe('no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('native stage change returns to the filtered URL', async ({ page }) => {
		await newUser(page);
		await page.goto('/app');
		await page.getByPlaceholder('Add an idea…').fill('Plain idea');
		await page.getByPlaceholder('Add an idea…').press('Enter');
		await expect(page.getByRole('link', { name: 'Plain idea' })).toBeVisible();
		await page.goto('/app/list?stage=idea');
		await page.getByRole('listitem').first().getByRole('combobox').selectOption('planned');
		await page.getByRole('listitem').first().getByRole('button', { name: 'Save' }).click();
		await expect(page).toHaveURL(/\/app\/list\?stage=idea$/);
		await expect(page.getByText('No ideas match these filters.')).toBeVisible();
	});

	test('native search on the board keeps q after a stage change', async ({ page }) => {
		await newUser(page);
		await page.goto('/app');
		await page.getByPlaceholder('Add an idea…').fill('Garden');
		await page.getByPlaceholder('Add an idea…').press('Enter');
		await page.goto('/app?q=gard');
		await page.getByRole('listitem').first().getByRole('combobox').selectOption('planned');
		await page.getByRole('listitem').first().getByRole('button', { name: 'Save' }).click();
		await expect(page).toHaveURL(/\/app\?q=gard$/);
		await expect(
			page.getByRole('region', { name: 'Planned' }).getByRole('link', { name: 'Garden' })
		).toBeVisible();
	});
});
