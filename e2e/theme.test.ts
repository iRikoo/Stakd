import { expect, test, type Page } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

const password = 'correct-horse-battery';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const trigger = (page: Page, current: string) =>
	page.locator(`summary[aria-label="Theme: ${current}"]`);
const option = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
async function pick(page: Page, from: string, to: string) {
	await trigger(page, from).click();
	await option(page, to).click();
	await expect(option(page, to)).toBeHidden();
}
const themeCookie = async (page: Page) =>
	(await page.context().cookies()).find((c) => c.name === 'theme')?.value;

/** Picks light, dark, then system again, checking the page, cookie and button agree. */
async function setEach(page: Page, path: string) {
	const html = page.locator('html');
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto(path);
	await page.waitForLoadState('networkidle');
	await expect(html).not.toHaveAttribute('data-theme');

	await pick(page, 'system', 'Light');
	await expect(html).toHaveAttribute('data-theme', 'notes-light');
	await expect(html).toHaveCSS('color-scheme', 'light');
	expect(await themeCookie(page)).toBe('light');

	await pick(page, 'light', 'Dark');
	await expect(html).toHaveAttribute('data-theme', 'notes-dark');
	expect(await themeCookie(page)).toBe('dark');

	// The choice survives a reload, and is in the server's HTML so the page never flashes.
	await page.reload();
	await page.waitForLoadState('networkidle');
	await expect(html).toHaveAttribute('data-theme', 'notes-dark');
	expect(await (await page.request.get(path)).text()).toContain('data-theme="notes-dark"');

	await pick(page, 'dark', 'System');
	await expect(trigger(page, 'system')).toBeVisible();
	await expect(html).not.toHaveAttribute('data-theme');
	expect(await themeCookie(page)).toBeUndefined();
	// System follows the device while the page is open.
	await expect(html).toHaveCSS('color-scheme', 'dark');
	await page.emulateMedia({ colorScheme: 'light' });
	await expect(html).toHaveCSS('color-scheme', 'light');
}

test('app theme menu sets and persists', async ({ page }) => {
	await signUp(page, { name: 'Themer', email: uniqueEmail(), password });
	await setEach(page, '/app');
});

test('landing theme menu sets and persists', async ({ page }) => {
	await setEach(page, '/');
});

test('landing choice carries over on client-side navigation', async ({ page }) => {
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	await pick(page, 'system', 'Light');
	await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).click();
	await expect(page).toHaveURL('/privacy');
	await expect(trigger(page, 'light')).toBeVisible();
});

test('the menu marks the current theme and closes', async ({ page }) => {
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	await trigger(page, 'system').press('Enter');
	await expect(option(page, 'System')).toHaveAttribute('aria-pressed', 'true');
	await expect(option(page, 'Dark')).toHaveAttribute('aria-pressed', 'false');
	await page.keyboard.press('Escape');
	await expect(option(page, 'Dark')).toBeHidden();
	await expect(trigger(page, 'system')).toBeFocused();
	await trigger(page, 'system').click();
	await expect(option(page, 'Dark')).toBeVisible();
	await page.getByRole('heading', { level: 1 }).click();
	await expect(option(page, 'Dark')).toBeHidden();
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('the menu still sets the theme', async ({ page }) => {
		await page.goto('/');
		await trigger(page, 'system').click();
		await option(page, 'Dark').click();
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'notes-dark');
		await expect(page).toHaveURL('/');
	});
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

	const system = await request.post('/theme', {
		form: { theme: 'system' },
		headers: { origin, referer: origin + '/' },
		maxRedirects: 0
	});
	expect(system.status()).toBe(303);
	expect(system.headers()['location']).toBe('/');
	expect(system.headers()['set-cookie']).toMatch(/theme=;.*Max-Age=0/i);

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
