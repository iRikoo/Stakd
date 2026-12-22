import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

test('a wrong link leads back home when signed out', async ({ page }) => {
	const res = await page.goto('/nope');
	expect(res!.status()).toBe(404);
	await expect(page).toHaveTitle("This page isn't here · StackNote");
	await expect(page.getByRole('heading', { level: 1 })).toHaveText("This page isn't here");
	await page.getByRole('link', { name: 'Go to the home page' }).click();
	await expect(page).toHaveURL('/');
});

test('a missing idea or project keeps the navbar and leads to the board', async ({ page }) => {
	await signUp(page, { name: 'Lost', email: uniqueEmail(), password: 'correct-horse-battery' });
	for (const [path, title] of [
		['/app/ideas/gone', "This idea isn't here"],
		['/app/projects/gone', "This project isn't here"]
	]) {
		expect((await page.goto(path))!.status()).toBe(404);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
		await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
	}
	expect((await page.goto('/app/nope'))!.status()).toBe(404);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText("This page isn't here");
	await page.getByRole('link', { name: 'Go to your board' }).click();
	await expect(page).toHaveURL('/app');
});
