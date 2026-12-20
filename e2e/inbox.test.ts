import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi, createProjectUi } from './ui';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function newUser(page: Page) {
	await signUp(page, { name: 'Inboxer', email: uniqueEmail(), password });
}

async function openInbox(page: Page) {
	await page.goto('/app/inbox');
	await page.waitForLoadState('networkidle');
}

test('empty state', async ({ page }) => {
	await newUser(page);
	await openInbox(page);
	await expect(page.getByRole('heading', { name: 'Inbox', exact: true })).toBeVisible();
	await expect(page.getByText('Ideas not in a project yet.')).toBeVisible();
	await expect(page.getByText('Inbox is empty.')).toBeVisible();
});

test('quick-add shows the row', async ({ page }) => {
	await newUser(page);
	await openInbox(page);
	await addIdeaUi(page, 'Captured');
	const row = page.getByRole('listitem').first();
	await expect(row).toContainText('Captured');
	await expect(row).toContainText('Inbox');
});

test('project ideas do not appear', async ({ page }) => {
	await newUser(page);
	const id = await createProjectUi(page, 'Garden');
	await page.goto(`/app/projects/${id}`);
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'In a project');
	await openInbox(page);
	await expect(page.getByText('Inbox is empty.')).toBeVisible();
	await expect(page.getByRole('link', { name: 'In a project' })).toHaveCount(0);
});

test('search with no match', async ({ page }) => {
	await newUser(page);
	await openInbox(page);
	await addIdeaUi(page, 'Something');
	const search = page.getByRole('searchbox', { name: 'Search ideas' });
	await search.fill('zzz');
	await search.press('Enter');
	await expect(page).toHaveURL(/q=zzz/);
	await expect(page.getByText('No ideas match "zzz".')).toBeVisible();
	await page.getByRole('link', { name: 'Clear' }).click();
	await expect(page.getByRole('link', { name: 'Something' })).toBeVisible();
});

test('a forged projectId still makes an unassigned idea', async ({ page }) => {
	await newUser(page);
	const id = await createProjectUi(page, 'Mine');
	const origin = new URL(page.url()).origin;
	const res = await page.request.post('/app/inbox?/create', {
		headers: { origin, accept: 'text/html' },
		form: { title: 'Forged', projectId: id },
		maxRedirects: 0
	});
	expect(res.status()).toBe(303);
	await openInbox(page);
	await expect(page.getByRole('link', { name: 'Forged' })).toBeVisible();
	await page.goto(`/app/projects/${id}`);
	await expect(page.getByRole('link', { name: 'Forged' })).toHaveCount(0);
});

test.describe('no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('native quick-add on a searched inbox keeps the query', async ({ page }) => {
		await newUser(page);
		await page.goto('/app/inbox?q=zzz');
		await page.getByPlaceholder('Add an idea…').fill('Plain');
		await page.getByPlaceholder('Add an idea…').press('Enter');
		await expect(page).toHaveURL(/\/app\/inbox\?q=zzz$/);
		await page.goto('/app/inbox');
		await expect(page.getByRole('link', { name: 'Plain' })).toBeVisible();
	});
});
