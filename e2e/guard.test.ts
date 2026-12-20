import { expect, test } from '@playwright/test';
import { signUp, uniqueEmail } from './helpers';

const password = 'correct-horse-battery';

test('signed-out app redirect', async ({ page }) => {
	await page.goto('/app/x?y=1');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2Fapp%2Fx%3Fy%3D1$/);
});

test('paths that merely start with /app are not guarded', async ({ page }) => {
	await page.goto('/apple');
	await expect(page).toHaveURL(/\/apple$/);
});

test('signed-in app shows user', async ({ page }) => {
	const email = uniqueEmail();
	await signUp(page, { name: 'Ada Lovelace', email, password });
	await page.goto('/app');
	await expect(page.getByRole('heading', { name: 'Your ideas' })).toBeVisible();
	await expect(page.getByText('Ada Lovelace')).toBeVisible();
	await expect(page.getByText(email)).toBeVisible();
});

test('signed-in login bounces', async ({ page }) => {
	await signUp(page, { name: 'Bounce', email: uniqueEmail(), password });
	await page.goto('/login');
	await expect(page).toHaveURL(/\/app$/);
	await page.goto('/signup');
	await expect(page).toHaveURL(/\/app$/);
});

test('sign out', async ({ page }) => {
	await signUp(page, { name: 'Out', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await page.getByRole('button', { name: 'Sign out' }).click();
	await expect(page).toHaveURL(/\/$/);
	await page.goto('/app');
	await expect(page).toHaveURL(/\/login/);
});
