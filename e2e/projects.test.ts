import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi, createProjectUi } from './ui';

const password = 'Correct-horse-7';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function user(page: Page) {
	await signUp(page, { name: 'Projector', email: uniqueEmail(), password });
}

test('empty state', async ({ page }) => {
	await user(page);
	await page.goto('/app/projects');
	await expect(page.getByText('No projects yet.')).toBeVisible();
});

test('create project', async ({ page }) => {
	await user(page);
	await createProjectUi(page, 'Garden');
	await expect(page.getByRole('listitem').filter({ hasText: 'Garden' })).toContainText('0');
	await page.getByPlaceholder('New project name').fill('   ');
	await page.getByRole('button', { name: 'Create', exact: true }).click();
	await expect(page.getByRole('alert').filter({ hasText: 'Enter a name.' })).toBeVisible();
	await expect(page.getByRole('listitem')).toHaveCount(1);
});

test('rename', async ({ page }) => {
	await user(page);
	const id = await createProjectUi(page, 'Old name');
	await page.goto(`/app/projects/${id}`);
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Project name').fill('New name');
	await page.getByRole('button', { name: 'Rename' }).click();
	await expect(page.getByRole('heading', { name: 'New name' })).toBeVisible();
	await page.reload();
	await expect(page.getByRole('heading', { name: 'New name' })).toBeVisible();
});

test('quick-add on project page', async ({ page }) => {
	await user(page);
	const id = await createProjectUi(page, 'Garden');
	await page.goto(`/app/projects/${id}`);
	await page.waitForLoadState('networkidle');
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill('Seed swap');
	await input.press('Enter');
	await expect(page.getByRole('listitem').getByRole('link', { name: 'Seed swap' })).toBeVisible();
	await page.goto('/app');
	await expect(page.getByTestId('board-strip').getByRole('listitem').first()).toContainText(
		'Garden'
	);
	await page.goto('/app/projects');
	await expect(page.getByRole('listitem').filter({ hasText: 'Garden' })).toContainText('1');
});

test('delete project moves ideas to inbox', async ({ page }) => {
	await user(page);
	const id = await createProjectUi(page, 'Doomed');
	await page.goto(`/app/projects/${id}`);
	await page.waitForLoadState('networkidle');
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill('Survivor');
	await input.press('Enter');
	await expect(page.getByRole('link', { name: 'Survivor' })).toBeVisible();
	await page.getByRole('button', { name: 'Delete project' }).click();
	await expect(page.getByText('Delete this project? Its ideas move to the Inbox.')).toBeVisible();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page).toHaveURL(/\/app\/projects$/);
	await expect(page.getByText('No projects yet.')).toBeVisible();
	await page.goto('/app');
	await expect(page.getByTestId('board-strip').getByRole('listitem').first()).toContainText(
		'Survivor'
	);
	await expect(page.getByTestId('board-strip').getByRole('listitem').first()).toContainText(
		'Inbox'
	);
});

test('foreign id', async ({ page, browser }) => {
	await user(page);
	const id = await createProjectUi(page, 'Mine');
	const origin = new URL(page.url()).origin;
	const ctxB = await browser.newContext({
		baseURL: origin,
		extraHTTPHeaders: { 'x-forwarded-for': uniqueClientIp() }
	});
	const b = await ctxB.newPage();
	await signUp(b, { name: 'Intruder', email: uniqueEmail(), password });
	const url = `${origin}/app/projects/${id}`;
	expect((await b.goto(url))!.status()).toBe(404);
	const headers = { origin };
	expect(
		(await b.request.post(`${url}?/rename`, { headers, form: { name: 'Hacked' } })).status()
	).toBe(404);
	expect((await b.request.post(`${url}?/delete`, { headers, form: {} })).status()).toBe(404);
	expect((await b.request.post(`${url}?/create`, { headers, form: { title: 'x' } })).status()).toBe(
		404
	);
	await ctxB.close();
	await page.goto('/app/projects');
	await expect(page.getByRole('link', { name: 'Mine' })).toBeVisible();
});

test.describe('no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('create and delete without scripts', async ({ page }) => {
		await user(page);
		await page.goto('/app/projects');
		await page.getByPlaceholder('New project name').fill('Plain');
		await page.getByRole('button', { name: 'Create', exact: true }).click();
		await expect(page).toHaveURL(/\/app\/projects$/);
		await page.getByRole('link', { name: 'Plain' }).click();
		await page.getByRole('link', { name: 'Delete project' }).click();
		await page.getByRole('button', { name: 'Delete', exact: true }).click();
		await expect(page.getByText('No projects yet.')).toBeVisible();
	});
});

test('project board shows only that project', async ({ page }) => {
	await user(page);
	const id = await createProjectUi(page, 'Garden');
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'Loose idea');
	await page.goto(`/app/projects/${id}`);
	await page.waitForLoadState('networkidle');
	await expect(page.getByRole('region')).toHaveCount(6);
	await addIdeaUi(page, 'Seed swap');
	await expect(page.getByRole('link', { name: 'Loose idea' })).toHaveCount(0);
	const card = page.getByRole('region', { name: 'Idea', exact: true }).getByRole('listitem');
	await expect(card).toHaveCount(1);
	await expect(card).not.toContainText('Garden');
	await expect(card).not.toContainText('Inbox');
});

test('project board search narrows', async ({ page }) => {
	await user(page);
	const id = await createProjectUi(page, 'Garden');
	await page.goto(`/app/projects/${id}`);
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'Seed swap');
	await addIdeaUi(page, 'Compost bin');
	const search = page.getByRole('searchbox', { name: 'Search ideas' });
	await search.fill('compost');
	await search.press('Enter');
	await expect(page).toHaveURL(/q=compost/);
	await expect(page.getByRole('link', { name: 'Compost bin' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Seed swap' })).toHaveCount(0);
});

test.describe('failed rename, no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('keeps the submitted text', async ({ page }) => {
		await user(page);
		const id = await createProjectUi(page, 'Old name');
		await page.goto(`/app/projects/${id}`);
		await page.getByLabel('Project name').fill('   ');
		await page.getByRole('button', { name: 'Rename' }).click();
		await expect(page.getByRole('alert').filter({ hasText: 'Enter a name.' })).toBeVisible();
		await expect(page.getByLabel('Project name')).toHaveValue('   ');
	});
});

test('project rows show a stage bar', async ({ page }) => {
	await user(page);
	const id = await createProjectUi(page, 'Garden');
	await createProjectUi(page, 'Empty one');
	await page.goto(`/app/projects/${id}`);
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'A');
	await addIdeaUi(page, 'B');
	await addIdeaUi(page, 'C');
	await page
		.getByRole('region', { name: 'Idea', exact: true })
		.getByRole('combobox')
		.first()
		.selectOption('building');
	await expect(
		page.getByRole('region', { name: 'Building', exact: true }).getByRole('listitem')
	).toHaveCount(1);
	await page.goto('/app/projects');
	await page.waitForLoadState('networkidle');
	const garden = page.getByRole('listitem').filter({ hasText: 'Garden' });
	await expect(garden.getByTestId('stage-bar')).toHaveAttribute('title', '2 Idea · 1 Building');
	const empty = page.getByRole('listitem').filter({ hasText: 'Empty one' });
	await expect(empty.getByTestId('stage-bar')).toHaveAttribute('title', 'No ideas yet');
});
