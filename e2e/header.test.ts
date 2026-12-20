import { expect, test } from '@playwright/test';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

test.use({ viewport: { width: 1440, height: 900 } });

test('the brand and nav stay put on every page', async ({ page }) => {
	await signUp(page, { name: 'Header', email: uniqueEmail(), password: 'correct-horse-battery' });
	const xs: number[] = [];
	const navXs: number[] = [];
	for (const path of ['/app', '/app/list', '/app/inbox', '/app/projects']) {
		await page.goto(path);
		await page.waitForLoadState('networkidle');
		const brand = page.getByRole('link', { name: 'StackNote' });
		xs.push((await brand.boundingBox())!.x);
		const board = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Board' });
		navXs.push((await board.boundingBox())!.x);
	}
	expect(new Set(xs).size).toBe(1);
	// The brand sits at the far left of the viewport (px-5 = 20px).
	expect(xs[0]).toBeGreaterThanOrEqual(18);
	expect(xs[0]).toBeLessThanOrEqual(22);
	expect(new Set(navXs).size).toBe(1);
});

test('the active link is marked', async ({ page }) => {
	await signUp(page, { name: 'Header', email: uniqueEmail(), password: 'correct-horse-battery' });
	await page.goto('/app/list');
	await page.waitForLoadState('networkidle');
	const nav = page.getByRole('navigation', { name: 'Main' });
	await expect(nav.getByRole('link', { name: 'List' })).toHaveAttribute('aria-current', 'page');
	await expect(nav.getByRole('link', { name: 'Board' })).not.toHaveAttribute('aria-current', 'page');
});
