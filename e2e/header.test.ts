import { expect, test, type Locator } from '@playwright/test';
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
		const board = page
			.getByRole('navigation', { name: 'Main' })
			.getByRole('link', { name: 'Board' });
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
	await expect(nav.getByRole('link', { name: 'Board' })).not.toHaveAttribute(
		'aria-current',
		'page'
	);
});

test('the header stays tidy at every width', async ({ page }) => {
	await signUp(page, {
		name: 'Bartholomew Featherstonehaugh',
		email: uniqueEmail(),
		password: 'correct-horse-battery'
	});
	await page.goto('/app/list');
	await page.waitForLoadState('networkidle');
	const header = page.getByRole('banner');
	const nav = page.getByRole('navigation', { name: 'Main' });
	const midY = async (l: Locator) => {
		const b = (await l.boundingBox())!;
		return b.y + b.height / 2;
	};
	for (const width of [320, 360, 375, 639, 640, 767, 768, 900, 1023, 1024, 1279, 1280, 1440]) {
		await page.setViewportSize({ width, height: 800 });
		const brand = await midY(header.getByRole('link', { name: 'StackNote' }));
		const row = [
			header.getByRole('link', { name: 'Guide' }),
			header.locator('summary[aria-label^="Notifications"]'),
			header.locator('summary[aria-label^="Theme:"]'),
			header.getByRole('button', { name: 'Sign out' })
		];
		if (width >= 768) row.push(nav);
		row.push(
			width >= 1024
				? header.getByRole('searchbox')
				: header.getByRole('button', { name: 'Search', exact: true })
		);
		for (const item of row) {
			expect(Math.abs((await midY(item)) - brand), `${item} at ${width}px`).toBeLessThan(4);
		}
		const signOut = (await row[3].boundingBox())!;
		expect(
			Math.abs(signOut.x + signOut.width - (width - 20)),
			`right edge at ${width}px`
		).toBeLessThan(2);
		// Every tab fits without scrolling sideways.
		expect(await nav.evaluate((n) => n.scrollWidth - n.clientWidth), `tabs at ${width}px`).toBe(0);
	}
});
