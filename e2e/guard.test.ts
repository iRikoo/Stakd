import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'Correct-horse-7';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

test('signed-out app redirect', async ({ page }) => {
	await page.goto('/app?y=1');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2Fapp%3Fy%3D1$/);
});

test('signed-out unmatched /app path redirects', async ({ page }) => {
	await page.goto('/app/x?y=1');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2Fapp%2Fx%3Fy%3D1$/);
});

test('percent-encoded /app paths are guarded', async ({ page }) => {
	await page.goto('/%61pp');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2F%2561pp$/);
	await page.goto('/%61pp?y=1');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2F%2561pp%3Fy%3D1$/);
	await page.goto('/%61pp/x');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2F%2561pp%2Fx$/);
});

test('paths that merely start with /app are not guarded', async ({ page }) => {
	await page.goto('/apple');
	await expect(page).toHaveURL(/\/apple$/);
});

test('signed-in app shows user', async ({ page }) => {
	const email = uniqueEmail();
	await signUp(page, { name: 'Ada Lovelace', email, password });
	await page.goto('/app');
	await expect(page.getByRole('heading', { name: 'Board', exact: true })).toBeVisible();
	await expect(page.getByRole('banner').getByLabel('Account: Ada Lovelace')).toBeVisible();
	await expect(page.getByText(email)).toBeHidden();
});

test('signed-in login bounces', async ({ page }) => {
	await signUp(page, { name: 'Bounce', email: uniqueEmail(), password });
	await page.goto('/login');
	await expect(page).toHaveURL(/\/app$/);
	await page.goto('/signup');
	await expect(page).toHaveURL(/\/app$/);
});

test('signed-in login bounce keeps a safe redirectTo', async ({ page }) => {
	await signUp(page, { name: 'Keep', email: uniqueEmail(), password });
	await page.goto('/login?redirectTo=/app?y=1');
	await expect(page).toHaveURL(/\/app\?y=1$/);
	await page.goto('/login?redirectTo=//evil.test');
	await expect(page).toHaveURL(/\/app$/);
});

test('sign out', async ({ page }) => {
	await signUp(page, { name: 'Out', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.locator('summary[aria-label^="Account:"]').click();
	const button = page.getByRole('button', { name: 'Sign out' });
	await expect(button).toBeEnabled();
	await button.click();
	await expect(page).toHaveURL(/\/$/);
	await page.goto('/app');
	await expect(page).toHaveURL(/\/login/);
});

test('failed sign out shows an error and stays put', async ({ page }) => {
	await signUp(page, { name: 'Stuck', email: uniqueEmail(), password });
	await page.route('**/api/auth/sign-out', (route) =>
		route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"boom"}' })
	);
	await page.goto('/app');
	await page.locator('summary[aria-label^="Account:"]').click();
	const button = page.getByRole('button', { name: 'Sign out' });
	await expect(button).toBeEnabled();
	await button.click();
	await expect(page.getByRole('alert')).toHaveText("Couldn't sign out. Try again.");
	await expect(page).toHaveURL(/\/app$/);
	await expect(button).toBeEnabled();
});

test('signup name field is capped at 255 characters', async ({ page }) => {
	await page.goto('/signup');
	await expect(page.getByLabel('Name')).toHaveAttribute('maxlength', '255');
});
