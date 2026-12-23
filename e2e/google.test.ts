import { expect, test } from '@playwright/test';

// The default e2e server has no Google credentials, so the Google button is hidden there.
// To check the visible case, start a second dev server with fake keys in the process env, e.g.
//   GOOGLE_CLIENT_ID=fake-id GOOGLE_CLIENT_SECRET=fake-secret vite dev --port 5180
// and run: E2E_GOOGLE_BASE_URL=http://localhost:5180 npx playwright test e2e/google.test.ts
// The sign-in request is intercepted, so nothing ever reaches Google.
const base = process.env.E2E_GOOGLE_BASE_URL;

test.describe('google enabled', () => {
	test.skip(!base, 'set E2E_GOOGLE_BASE_URL to a server started with Google keys');

	test('the landing page mentions Google', async ({ page }) => {
		await page.goto(`${base}/`);
		await expect(
			page.getByText('Sign in with Google, or with email and a password.', { exact: true })
		).toBeVisible();
	});

	for (const path of ['/login', '/signup']) {
		test(`google button on ${path}`, async ({ page }) => {
			let body: Record<string, unknown> | null = null;
			await page.route('**/api/auth/sign-in/social', async (route) => {
				body = route.request().postDataJSON();
				// Better Auth's client follows `url` when `redirect` is true; send it home instead of Google.
				await route.fulfill({ json: { url: `${base}/?mocked-google`, redirect: true } });
			});

			await page.goto(`${base}${path}?redirectTo=${encodeURIComponent('/app/x')}`);
			const button = page.getByRole('button', { name: 'Continue with Google' });
			await expect(button).toBeVisible();
			await expect(page.getByText('or', { exact: true })).toBeVisible();

			await button.click();
			await expect(page).toHaveURL(/\/\?mocked-google$/);
			expect(body).toMatchObject({
				provider: 'google',
				callbackURL: '/app/x',
				errorCallbackURL: '/login?error=google&redirectTo=%2Fapp%2Fx'
			});
		});
	}
});
