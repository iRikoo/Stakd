import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

test('toggle persists', async ({ page }) => {
	await signUp(page, { name: 'Themer', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	const button = page.getByRole('button', { name: /Switch to (dark|light) theme/ });
	const target = (await button.getAttribute('aria-label'))!.includes('dark') ? 'dark' : 'light';
	await button.click();
	// The page, the cookie and the button all agree on the theme that was picked.
	await expect(page.locator('html')).toHaveAttribute('data-theme', `notes-${target}`);
	expect((await page.context().cookies()).find((c) => c.name === 'theme')?.value).toBe(target);
	await expect(
		page.getByRole('button', { name: `Switch to ${target === 'dark' ? 'light' : 'dark'} theme` })
	).toBeVisible();
	await button.click();
	await expect(page.locator('html')).toHaveAttribute(
		'data-theme',
		`notes-${target === 'dark' ? 'light' : 'dark'}`
	);
	await button.click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', `notes-${target}`);
	const theme = await page.locator('html').getAttribute('data-theme');
	await page.reload();
	await page.waitForLoadState('networkidle');
	await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);
	const res = await page.request.get('/app');
	expect(await res.text()).toContain(`data-theme="${theme}"`);
});

test('native post', async ({ page, request, baseURL }) => {
	const origin = new URL(baseURL!).origin;
	const ok = await request.post('/theme', {
		form: { theme: 'dark' },
		headers: { origin, referer: origin + '/app/list' },
		maxRedirects: 0
	});
	expect(ok.status()).toBe(303);
	expect(ok.headers()['location']).toBe('/app/list');
	expect(ok.headers()['set-cookie']).toContain('theme=dark');

	const bad = await request.post('/theme', {
		form: { theme: 'blue' },
		headers: { origin, referer: origin + '/app' },
		maxRedirects: 0
	});
	expect(bad.status()).toBe(400);

	const foreign = await request.post('/theme', {
		form: { theme: 'dark' },
		headers: { origin, referer: 'http://evil.example/x' },
		maxRedirects: 0
	});
	expect(foreign.headers()['location']).toBe('/app');

	// SvelteKit's CSRF origin check is off under the dev server, so a cross-origin 403 can't be
	// asserted here; /theme is a plain +server.ts POST and keeps the check in production.
});

test('a title containing the placeholder is not rewritten', async ({ page }) => {
	await signUp(page, { name: 'Placeholder', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill('%app.theme%');
	await input.press('Enter');
	const link = page.getByRole('link', { name: '%app.theme%' });
	await expect(link).toBeVisible();
	await link.click();
	await expect(page).toHaveURL(/\/app\/ideas\/[\w-]+$/);
	await page.waitForLoadState('networkidle');
	const res = await page.request.get(page.url());
	expect(await res.text()).toContain('value="%app.theme%"');
	await expect(page.getByLabel('Title')).toHaveValue('%app.theme%');
});
