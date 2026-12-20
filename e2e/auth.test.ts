import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

/** Create an account through the API, then drop its session cookie. */
async function existingUser(page: Page, name = 'Grace Hopper') {
	const email = uniqueEmail();
	await signUp(page, { name, email, password });
	await page.context().clearCookies();
	return { name, email };
}

async function signInWith(page: Page, email: string, pw: string) {
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill(pw);
	await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

test('sign up', async ({ page }) => {
	const email = uniqueEmail();
	await page.goto('/signup');
	await page.getByLabel('Name').fill('Ada Lovelace');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill(password);
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL(/\/app$/);
	await expect(page.getByText('Ada Lovelace')).toBeVisible();
	await expect(page.getByText(email)).toBeVisible();
});

test('sign in', async ({ page }) => {
	const user = await existingUser(page);
	await page.goto('/login');
	await signInWith(page, user.email, password);
	await expect(page).toHaveURL(/\/app$/);
	await expect(page.getByText(user.name)).toBeVisible();
});

test('wrong password', async ({ page }) => {
	const user = await existingUser(page);
	await page.goto('/login');
	await signInWith(page, user.email, 'not-the-password');
	await expect(page.getByRole('alert')).toHaveText('Wrong email or password.');
	await expect(page).toHaveURL(/\/login$/);
});

test('duplicate email', async ({ page }) => {
	const user = await existingUser(page);
	await page.goto('/signup');
	await page.getByLabel('Name').fill('Someone Else');
	await page.getByLabel('Email').fill(user.email);
	await page.getByLabel('Password').fill(password);
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page.getByRole('alert')).toHaveText('That email is already used. Sign in instead.');
	await expect(page).toHaveURL(/\/signup$/);
});

test('redirectTo returns', async ({ page }) => {
	const user = await existingUser(page);
	await page.goto('/app?x=1');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2Fapp%3Fx%3D1$/);
	await signInWith(page, user.email, password);
	await expect(page).toHaveURL('http://localhost:5173/app?x=1');
});

for (const hostile of ['//evil.example', 'https://evil.example']) {
	test(`hostile redirectTo ${hostile}`, async ({ page }) => {
		const user = await existingUser(page);
		await page.goto(`/login?redirectTo=${encodeURIComponent(hostile)}`);
		await signInWith(page, user.email, password);
		await expect(page).toHaveURL('http://localhost:5173/app');
	});
}

test('google hidden', async ({ page }) => {
	// The default e2e environment has no Google credentials, so googleEnabled is false.
	// The visible case is covered by e2e/google.test.ts against a server started with fake keys.
	for (const path of ['/login', '/signup']) {
		await page.goto(path);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Continue with Google' })).toHaveCount(0);
		await expect(page.getByText('or', { exact: true })).toHaveCount(0);
	}
});

test('google error message', async ({ page }) => {
	await page.goto('/login?error=google');
	await expect(page.getByRole('alert')).toHaveText("Google sign-in didn't work. Try again.");
	// Better Auth appends its own code to errorCallbackURL: ?error=google&error=account_not_linked
	await page.goto('/login?error=google&error=account_not_linked');
	await expect(page.getByRole('alert')).toHaveText(
		'This email already has an account. Sign in with your password.'
	);
});

test('pages link to each other and home', async ({ page }) => {
	await page.goto('/login');
	await page.getByRole('link', { name: 'Create an account' }).click();
	await expect(page).toHaveURL(/\/signup$/);
	await page.getByRole('link', { name: 'Sign in' }).click();
	await expect(page).toHaveURL(/\/login$/);
	await page.getByRole('link', { name: 'Notes Tracker' }).click();
	await expect(page).toHaveURL('http://localhost:5173/');
});
