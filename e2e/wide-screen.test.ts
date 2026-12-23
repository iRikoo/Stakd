import { expect, type Page, password, signUp, test, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

async function start(page: Page) {
	await signUp(page, { name: 'Wide', email: uniqueEmail(), password });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

const fontSize = (page: Page) =>
	page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

const width = async (page: Page, selector: string) =>
	(await page.locator(selector).first().boundingBox())!.width;

test('everything grows together on a wide screen and stays put on a laptop', async ({ page }) => {
	await start(page);
	await page.goto('/app/list');

	await page.setViewportSize({ width: 1440, height: 900 });
	expect(await fontSize(page)).toBe(16);
	expect(await width(page, 'main')).toBe(960);
	await expect(page.locator('h1')).toHaveCSS('font-size', '32px');

	await page.setViewportSize({ width: 1920, height: 1080 });
	expect(await fontSize(page)).toBeCloseTo(19.2);
	expect(await width(page, 'main')).toBeCloseTo(1152, 0);
	await expect(page.locator('h1')).toHaveCSS('font-size', '38.4px');
});

test('zooming in always makes the text bigger', async ({ page }) => {
	await page.goto('/login');
	let last = 0;
	// Zooming in leaves the page fewer pixels and draws each of them bigger.
	for (const zoom of [1, 1.1, 1.25, 1.5, 1.75, 2]) {
		await page.setViewportSize({ width: Math.round(1920 / zoom), height: 900 });
		const shown = (await fontSize(page)) * zoom;
		expect(shown, `at ${zoom * 100}%`).toBeGreaterThan(last);
		last = shown;
	}
});

test('the move menu opens beside its button on a wide screen', async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 1080 });
	await start(page);
	await addIdeaUi(page, 'First');
	await addIdeaUi(page, 'Second');
	const button = page.getByRole('button', { name: /^Move First,/ });
	await button.click();
	const menu = page.locator('[popover]:popover-open');
	await expect(menu).toBeVisible();
	const b = (await button.boundingBox())!;
	const m = (await menu.boundingBox())!;
	expect(Math.abs(m.x + m.width - (b.x + b.width))).toBeLessThan(2);
});

test('the landing board has room for its cards on a tablet', async ({ page }) => {
	await page.setViewportSize({ width: 768, height: 1024 });
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	const notes = page.getByRole('img', { name: /^Preview of the idea board/ }).locator('.truncate');
	expect(await notes.count()).toBeGreaterThan(0);
	const cut = await notes.evaluateAll(
		(all) => all.filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth).length
	);
	expect(cut).toBe(0);
});
