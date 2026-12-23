import { expect, test, type Browser, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { createProjectUi } from './ui';

const password = 'Correct-horse-7';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function start(page: Page, title = 'Original title') {
	await signUp(page, { name: 'Editor', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill(title);
	await input.press('Enter');
	const link = page.getByRole('link', { name: title });
	await expect(link).toBeVisible();
	await link.click();
	await expect(page).toHaveURL(/\/app\/ideas\/[\w-]+$/);
	await page.waitForLoadState('networkidle');
	return page.url();
}

test('edit and save', async ({ page }) => {
	const url = await start(page);
	const project = await createProjectUi(page, 'Garden');
	await page.goto(url);
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Title').fill('New title');
	await page.getByLabel('Note').fill('Some note');
	await page.getByLabel('Project').selectOption(project);
	await page.getByLabel('Stage').selectOption('exploring');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByText('Saved.')).toBeVisible();
	await page.goto(url);
	await expect(page.getByLabel('Title')).toHaveValue('New title');
	await expect(page.getByLabel('Note')).toHaveValue('Some note');
	await expect(page.getByLabel('Project')).toHaveValue(project);
	await expect(page.getByLabel('Stage')).toHaveValue('exploring');
});

test('move to inbox', async ({ page }) => {
	const url = await start(page);
	const project = await createProjectUi(page, 'Garden');
	await page.goto(url);
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Project').selectOption(project);
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByText('Saved.')).toBeVisible();
	await page.getByLabel('Project').selectOption({ label: 'Inbox' });
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByLabel('Project')).toHaveValue('inbox');
	await page.getByRole('link', { name: 'Back to ideas' }).click();
	await expect(
		page.getByTestId('board-strip').getByRole('listitem').first().getByText('Inbox')
	).toBeVisible();
});

test('validation', async ({ page }) => {
	const url = await start(page);
	await page.getByLabel('Title').fill('   ');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('alert').filter({ hasText: 'Enter a title.' })).toBeVisible();
	await page.goto(url);
	await expect(page.getByLabel('Title')).toHaveValue('Original title');
});

test('delete confirm', async ({ page }) => {
	await start(page);
	await page.getByRole('button', { name: 'Delete idea' }).click();
	await expect(page.getByText("Delete this idea? This can't be undone.")).toBeVisible();
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect(page.getByText("Delete this idea? This can't be undone.")).toBeHidden();
	await expect(page.getByLabel('Title')).toHaveValue('Original title');
	await page.getByRole('button', { name: 'Delete idea' }).click();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page).toHaveURL(/\/app$/);
	await expect(
		page.getByRole('region', { name: 'Idea', exact: true }).getByText('Nothing here')
	).toBeVisible();
	await expect(page.getByTestId('board-strip').getByRole('listitem')).toHaveCount(0);
});

test.describe('no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('edit and delete without scripts', async ({ page }) => {
		await signUp(page, { name: 'NoJs', email: uniqueEmail(), password });
		await page.goto('/app');
		const input = page.getByPlaceholder('Add an idea…');
		await input.fill('Plain one');
		await input.press('Enter');
		await page.getByRole('link', { name: 'Plain one' }).click();
		await page.getByLabel('Title').fill('   ');
		await page.getByLabel('Note').fill('keep my note');
		await page.getByRole('button', { name: 'Save changes' }).click();
		await expect(page.getByRole('alert').filter({ hasText: 'Enter a title.' })).toBeVisible();
		await expect(page.getByLabel('Note')).toHaveValue('keep my note');
		await page.getByLabel('Title').fill('Plain two');
		await page.getByRole('button', { name: 'Save changes' }).click();
		await expect(page.getByLabel('Title')).toHaveValue('Plain two');
		await page.getByRole('link', { name: 'Delete idea' }).click();
		await expect(page.getByText("Delete this idea? This can't be undone.")).toBeVisible();
		await page.getByRole('button', { name: 'Delete', exact: true }).click();
		await expect(page).toHaveURL(/\/app$/);
		await expect(
			page.getByRole('region', { name: 'Idea', exact: true }).getByText('Nothing here')
		).toBeVisible();
		await expect(page.getByTestId('board-strip').getByRole('listitem')).toHaveCount(0);
	});
});

async function foreignSetup(page: Page, browser: Browser) {
	const url = await start(page, 'Private idea');
	const origin = new URL(url).origin;
	const ctxB = await browser.newContext({
		baseURL: origin,
		extraHTTPHeaders: { 'x-forwarded-for': uniqueClientIp() }
	});
	const b = await ctxB.newPage();
	await signUp(b, { name: 'Intruder', email: uniqueEmail(), password });
	return { url, origin, b, ctxB, id: url.split('/').pop()! };
}

test('foreign id', async ({ page, browser }) => {
	const { url, origin, b, ctxB, id } = await foreignSetup(page, browser);
	const headers = { origin };
	expect((await b.goto(url))!.status()).toBe(404);
	const save = await b.request.post(`${url}?/save`, {
		headers,
		form: { title: 'Hacked', body: '', projectId: 'inbox', stage: 'shipped' }
	});
	expect(save.status()).toBe(404);
	const del = await b.request.post(`${url}?/delete`, { headers, form: {} });
	expect(del.status()).toBe(404);
	const stage = await b.request.post(`${origin}/app?/stage`, {
		headers,
		form: { id, stage: 'shipped' }
	});
	expect(stage.status()).toBe(404);
	await ctxB.close();
	await page.goto(url);
	await expect(page.getByLabel('Title')).toHaveValue('Private idea');
	await expect(page.getByLabel('Stage')).toHaveValue('idea');
});

test('foreign project id', async ({ page, browser }) => {
	const url = await start(page);
	const origin = new URL(url).origin;
	const ctxB = await browser.newContext({
		baseURL: origin,
		extraHTTPHeaders: { 'x-forwarded-for': uniqueClientIp() }
	});
	const b = await ctxB.newPage();
	await signUp(b, { name: 'Other', email: uniqueEmail(), password });
	const foreign = await createProjectUi(b, 'Theirs');
	await ctxB.close();
	const res = await page.request.post(`${url}?/save`, {
		headers: { origin, 'x-sveltekit-action': 'true' },
		form: { title: 'Changed', body: '', projectId: foreign, stage: 'idea' }
	});
	expect(res.status()).toBe(400);
	expect(await res.text()).toContain('projectId');
	await page.goto(url);
	await expect(page.getByLabel('Title')).toHaveValue('Original title');
	await expect(page.getByLabel('Project')).toHaveValue('inbox');
});

test('bogus stage', async ({ page }) => {
	const url = await start(page);
	const origin = new URL(url).origin;
	const id = url.split('/').pop()!;
	const res = await page.request.post(`${origin}/app?/stage`, {
		headers: { origin },
		form: { id, stage: 'nonsense' }
	});
	expect(res.status()).toBe(400);
	await page.goto(url);
	await expect(page.getByLabel('Stage')).toHaveValue('idea');
});

test('unknown id', async ({ page }) => {
	await signUp(page, { name: 'Lost', email: uniqueEmail(), password });
	const res = await page.goto('/app/ideas/not-a-real-id');
	expect(res!.status()).toBe(404);
});

test('saved notice drops ?saved from the URL', async ({ page }) => {
	const url = await start(page);
	await page.goto(`${url}?saved`);
	await page.waitForLoadState('networkidle');
	await expect(page.getByText('Saved.')).toBeVisible();
	await expect(page).not.toHaveURL(/saved/);
	await page.reload();
	await expect(page.getByText('Saved.')).toHaveCount(0);
});
