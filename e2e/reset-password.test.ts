import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'Correct-horse-7';
const newPassword = 'Better-staple-8';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function askForLink(page: Page, email: string) {
	await page.goto('/login');
	await page.getByRole('link', { name: 'Forgot password?' }).click();
	await expect(page).toHaveURL(/\/forgot-password$/);
	await page.getByLabel('Email').fill(email);
	await page.getByRole('button', { name: 'Send reset link' }).click();
	await expect(page.getByRole('status')).toContainText('If that email has an account');
}

/** In development, emails to `.test` addresses are saved in `.mail/` instead of sent. */
const readMail = (email: string) => readFile(`.mail/${email}.txt`, 'utf8');

async function linkFor(email: string): Promise<string> {
	return (await readMail(email)).match(/http\S+/)![0];
}

test('reset a forgotten password from the emailed link', async ({ page, browser }) => {
	const email = uniqueEmail();
	await signUp(page, { name: 'Forgetful', email, password });
	// Still signed in on another device, which the reset should sign out.
	const other = await browser.newContext({ storageState: await page.context().storageState() });
	const otherPage = await other.newPage();
	await otherPage.goto('/app');
	await expect(otherPage).toHaveURL(/\/app$/);
	await page.context().clearCookies();

	await askForLink(page, email);
	const link = await linkFor(email);
	await page.goto(link);
	await expect(page).toHaveURL(/\/reset-password\?token=/);
	await page.getByLabel('New password').fill(newPassword);
	await page.getByRole('button', { name: 'Change password' }).click();
	await expect(page).toHaveURL(/\/login\?reset=1$/);
	await expect(page.getByRole('status')).toHaveText(
		'Password changed. Sign in with your new password.'
	);

	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill(password);
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page.getByRole('alert')).toHaveText('Wrong email or password.');
	await page.getByLabel('Password').fill(newPassword);
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page).toHaveURL(/\/app$/);

	await otherPage.goto('/app');
	await expect(otherPage).toHaveURL(/\/login/);
	await other.close();

	// The link only works once.
	await page.context().clearCookies();
	await page.goto(link);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText("This link doesn't work");
	await page.getByRole('link', { name: 'Send a new link' }).click();
	await expect(page).toHaveURL(/\/forgot-password$/);
});

test('an unknown email gets the same answer and no email', async ({ page }) => {
	const email = uniqueEmail();
	await askForLink(page, email);
	await expect(readMail(email)).rejects.toThrow();
});

test('opened without a link', async ({ page }) => {
	await page.goto('/reset-password');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText("This link doesn't work");
	await expect(page.getByLabel('New password')).toHaveCount(0);
});

test('sign-up lists what a password still needs', async ({ page }) => {
	await page.goto('/signup');
	const email = uniqueEmail();
	await page.getByLabel('Name').fill('Weak');
	await page.getByLabel('Email').fill(email);
	const rule = (name: string) => page.getByRole('listitem').filter({ hasText: name });
	await page.getByLabel('Password').fill('abcdefgh');
	await expect(rule('At least 8 characters')).toContainText('Done');
	await expect(rule('One uppercase letter')).not.toContainText('Done');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page.getByRole('alert')).toContainText('one uppercase letter');
	await expect(page).toHaveURL(/\/signup$/);

	await page.getByLabel('Password').fill(password);
	await expect(page.getByRole('listitem').filter({ hasText: 'Done' })).toHaveCount(5);
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL(/\/app$/);
});

test('the server refuses weak passwords too', async ({ page }) => {
	const email = uniqueEmail();
	const weak = { name: 'Weak', email, password: 'abcdefgh' };
	const res = await page.request.post('/api/auth/sign-up/email', { data: weak });
	expect(res.status()).toBe(400);
	expect((await res.json()).code).toBe('PASSWORD_TOO_WEAK');

	await signUp(page, { ...weak, password });
	await page.context().clearCookies();
	await askForLink(page, email);
	await page.goto(await linkFor(email));
	const token = new URL(page.url()).searchParams.get('token');
	const reset = await page.request.post('/api/auth/reset-password', {
		data: { newPassword: 'abcdefgh', token }
	});
	expect(reset.status()).toBe(400);
	expect((await reset.json()).code).toBe('PASSWORD_TOO_WEAK');
});
