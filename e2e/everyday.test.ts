import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

async function newUser(page: Page) {
	await signUp(page, { name: 'Daily', email: uniqueEmail(), password: 'correct-horse-battery' });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

async function openIdea(page: Page, title: string) {
	await page.goto('/app');
	await page.getByRole('link', { name: title, exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Edit idea' })).toBeVisible();
	await page.waitForLoadState('networkidle');
}

test('drag a card to another column', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Drag me');
	const card = column(page, 'Idea').getByRole('listitem');
	const from = (await card.boundingBox())!;
	const building = column(page, 'Building');
	const to = (await building.boundingBox())!;
	await page.mouse.move(from.x + 5, from.y + 5);
	await page.mouse.down();
	await page.mouse.move(to.x + 80, to.y + 30, { steps: 8 });
	await expect(building).toHaveClass(/border-primary/);
	await page.mouse.up();
	await expect(column(page, 'Building').getByText('Drag me')).toBeVisible();
	await expect(page.getByTestId('count-idea')).toHaveText('0');
	await page.reload();
	await expect(column(page, 'Building').getByText('Drag me')).toBeVisible();
});

test('dropping a card where it was changes nothing', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Stay');
	let posts = 0;
	page.on('request', (r) => {
		if (r.method() === 'POST') posts++;
	});
	const idea = column(page, 'Idea');
	await idea.getByRole('listitem').dragTo(idea.getByRole('heading'));
	await expect(idea.getByText('Stay')).toBeVisible();
	expect(posts).toBe(0);
});

test('tags show on cards and filter the list', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Tiny game');
	await addIdeaUi(page, 'Bike map');
	await openIdea(page, 'Tiny game');
	await page.getByLabel('Tags').fill('#Game, Web');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('status')).toHaveText('Saved.');
	await expect(page.getByLabel('Tags')).toHaveValue('game, web');

	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await page.getByRole('link', { name: '#game' }).click();
	await expect(page).toHaveURL(/\/app\/list\?tag=game$/);
	await expect(page.getByRole('link', { name: 'Tiny game', exact: true })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Bike map' })).toHaveCount(0);
	await page.getByRole('combobox', { name: 'Tag', exact: true }).selectOption('');
	await expect(page.getByRole('link', { name: 'Bike map' })).toBeVisible();
});

test('a link opens from the card and the list', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Tiny game');
	await expect(page.getByRole('link', { name: 'Visit Tiny game' })).toHaveCount(0);
	await openIdea(page, 'Tiny game');
	await page.getByLabel('Link', { exact: true }).fill('github.com/me/game');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('status')).toHaveText('Saved.');
	for (const path of ['/app', '/app/list']) {
		await page.goto(path);
		const visit = page.getByRole('link', { name: 'Visit Tiny game' });
		await expect(visit).toHaveAttribute('href', 'https://github.com/me/game');
		await expect(visit).toHaveAttribute('target', '_blank');
	}
});
