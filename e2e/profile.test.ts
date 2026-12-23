import { expect, test, type Page } from '@playwright/test';
import { makeGoogleOnly } from './db';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi, createProjectUi } from './ui';

const password = 'Correct-horse-7';
const newPassword = 'Better-staple-8';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

async function newUser(page: Page, name = 'ada Lovelace') {
	const email = uniqueEmail();
	await signUp(page, { name, email, password });
	return { name, email };
}

async function openProfile(page: Page) {
	await page.goto('/app/profile');
	await page.waitForLoadState('networkidle');
}

const menu = (page: Page) => page.getByRole('banner').locator('summary[aria-label^="Account:"]');
const nameForm = (page: Page) => page.getByRole('form', { name: 'Your name' });
const passwordForm = (page: Page) => page.getByRole('form', { name: 'Change password' });

async function changePassword(page: Page, current: string, next: string) {
	const form = passwordForm(page);
	await form.getByLabel('Current password').fill(current);
	await form.getByLabel('New password').fill(next);
	await form.getByRole('button', { name: 'Change password' }).click();
}

test('open the profile from the account menu', async ({ page }) => {
	const user = await newUser(page);
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	const header = page.getByRole('banner');
	await expect(menu(page)).toHaveAttribute('aria-label', `Account: ${user.name}`);
	await expect(menu(page)).toHaveText('A', { useInnerText: true });
	await expect(header.getByRole('link', { name: 'Profile' })).toBeHidden();

	await menu(page).click();
	await expect(header.getByText(user.name, { exact: true })).toBeVisible();
	await expect(header.getByText(user.email)).toBeVisible();
	await expect(header.getByRole('button', { name: 'Sign out' })).toBeVisible();
	await header.getByRole('link', { name: 'Profile' }).click();

	await expect(page).toHaveURL(/\/app\/profile$/);
	await expect(page).toHaveTitle('Profile · StackNote');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Profile');
	const main = page.getByRole('main');
	await expect(main.getByText(user.email)).toBeVisible();
	await expect(main.getByText(/Joined [A-Z][a-z]+ \d{1,2}, \d{4}/)).toBeVisible();
	await expect(nameForm(page).getByLabel('Name', { exact: true })).toHaveValue(user.name);
	for (const id of ['profile-ideas', 'profile-projects', 'profile-shipped']) {
		await expect(page.getByTestId(id)).toHaveText('0');
	}
});

test('the counts follow the ideas and projects', async ({ page }) => {
	await newUser(page);
	await createProjectUi(page, 'Garden');
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await addIdeaUi(page, 'Tiny game');
	const column = (name: string) => page.getByRole('region', { name, exact: true });
	await column('Idea').getByRole('combobox').selectOption('shipped');
	await expect(column('Shipped').getByRole('link', { name: 'Tiny game' })).toBeVisible();
	await addIdeaUi(page, 'Bike map');
	await addIdeaUi(page, 'Seed swap');

	await openProfile(page);
	await expect(page.getByTestId('profile-ideas')).toHaveText('3');
	await expect(page.getByTestId('profile-projects')).toHaveText('1');
	await expect(page.getByTestId('profile-shipped')).toHaveText('1');
});

test('rename, and refuse a blank name', async ({ page }) => {
	await newUser(page);
	await openProfile(page);
	const form = nameForm(page);
	const input = form.getByLabel('Name', { exact: true });

	// A marker that a full page load would wipe.
	await page.evaluate(() => document.body.setAttribute('data-same-page', ''));
	await input.fill('Grace Hopper');
	await form.getByRole('button', { name: 'Save name' }).click();
	await expect(form.getByRole('status')).toHaveText('Name saved.');
	await expect(menu(page)).toHaveAttribute('aria-label', 'Account: Grace Hopper');
	await expect(menu(page)).toHaveText('G', { useInnerText: true });
	await expect(page.locator('body[data-same-page]')).toHaveCount(1);

	await page.reload();
	await page.waitForLoadState('networkidle');
	await expect(input).toHaveValue('Grace Hopper');
	await expect(menu(page)).toHaveAttribute('aria-label', 'Account: Grace Hopper');

	await input.fill('   ');
	await form.getByRole('button', { name: 'Save name' }).click();
	await expect(form.getByRole('alert')).toHaveText('Enter a name.');
	await page.reload();
	await expect(input).toHaveValue('Grace Hopper');
	await expect(menu(page)).toHaveAttribute('aria-label', 'Account: Grace Hopper');
});

test('change the password and sign out other devices', async ({ page, browser }) => {
	const user = await newUser(page);
	// A second session of its own, on another device.
	const other = await browser.newContext({
		extraHTTPHeaders: { 'x-forwarded-for': uniqueClientIp() }
	});
	const otherPage = await other.newPage();
	const signedIn = await otherPage.request.post('/api/auth/sign-in/email', {
		data: { email: user.email, password }
	});
	expect(signedIn.ok()).toBe(true);
	await otherPage.goto('/app');
	await expect(otherPage).toHaveURL(/\/app$/);

	await openProfile(page);
	const form = passwordForm(page);

	await changePassword(page, 'Wrong-horse-7', newPassword);
	await expect(form.getByRole('alert')).toHaveText('Your current password is wrong.');

	await changePassword(page, password, 'abcdefg-1');
	await expect(form.getByRole('alert')).toContainText('one uppercase letter');
	const rule = form.getByRole('listitem').filter({ hasText: 'One uppercase letter' });
	await expect(rule).not.toContainText('Done');

	await changePassword(page, password, newPassword);
	await expect(form.getByRole('status')).toHaveText(
		'Password changed. Other devices are signed out.'
	);
	await expect(form.getByLabel('Current password')).toHaveValue('');
	await expect(form.getByLabel('New password')).toHaveValue('');

	// This device stays signed in, the other one does not.
	await page.reload();
	await expect(page).toHaveURL(/\/app\/profile$/);
	await otherPage.goto('/app');
	await expect(otherPage).toHaveURL(/\/login/);
	await other.close();

	await page.context().clearCookies();
	await page.goto('/login');
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Email').fill(user.email);
	await page.getByLabel('Password').fill(password);
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page.getByRole('alert')).toHaveText('Wrong email or password.');
	await page.getByLabel('Password').fill(newPassword);
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
	await expect(page).toHaveURL(/\/app$/);
});

test('the server refuses a weak new password', async ({ page }) => {
	await newUser(page);
	await page.goto('/app');
	const res = await page.request.post('/api/auth/change-password', {
		// Better Auth wants an origin on requests that carry a session cookie.
		headers: { origin: new URL(page.url()).origin },
		data: { currentPassword: password, newPassword: 'abcdefgh' }
	});
	expect(res.status()).toBe(400);
	expect((await res.json()).code).toBe('PASSWORD_TOO_WEAK');
});

test('someone who only uses Google has no password form', async ({ page }) => {
	const { email } = await newUser(page);
	await makeGoogleOnly(email);
	await openProfile(page);
	await expect(page.getByText('You sign in with Google')).toBeVisible();
	await expect(passwordForm(page)).toHaveCount(0);
});

test('sign out from the account menu', async ({ page }) => {
	await newUser(page);
	await openProfile(page);
	await menu(page).click();
	await page.getByRole('banner').getByRole('button', { name: 'Sign out' }).click();
	await expect(page).toHaveURL('http://localhost:5173/');
	await page.goto('/app/profile');
	await expect(page).toHaveURL(/\/login/);
});

test('signed out, the profile asks you to sign in', async ({ page }) => {
	await page.goto('/app/profile');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2Fapp%2Fprofile$/);
});

test('no sideways scrolling on a narrow phone', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 700 });
	await newUser(page, 'Bartholomew Featherstonehaugh-Worthingtonshire');
	await openProfile(page);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Profile');
	// The page clips what sticks out instead of scrolling, so check the edges themselves.
	const sticksOut = () =>
		page.evaluate(() =>
			[...document.querySelectorAll('header *, main *')]
				.filter((el) => el.checkVisibility())
				.map((el) => ({ el, box: el.getBoundingClientRect() }))
				.filter(({ box }) => box.width > 0 && (box.left < 0 || box.right > innerWidth))
				.map(({ el }) => el.outerHTML.slice(0, 80))
		);
	expect(await sticksOut()).toEqual([]);
	await menu(page).click();
	await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
	expect(await sticksOut(), 'with the account menu open').toEqual([]);
});
