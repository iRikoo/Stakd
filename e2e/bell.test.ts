import { expect, test, type Page } from '@playwright/test';
import { backdateIdea } from './db';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const bell = (page: Page) => page.locator('summary[aria-label^="Notifications"]');
const panel = (page: Page) => page.getByRole('region', { name: 'Notifications', exact: true });
const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

async function open(page: Page, path = '/app') {
	await page.goto(path);
	await page.waitForLoadState('networkidle');
}

/** Adds an idea in Building, last touched `days` ago, and returns its id. */
async function building(page: Page, title: string, days: number, step?: string): Promise<string> {
	await addIdeaUi(page, title);
	await column(page, 'Idea').getByRole('combobox').selectOption('building');
	const link = column(page, 'Building').getByRole('link', { name: title, exact: true });
	await expect(link).toBeVisible();
	const id = (await link.getAttribute('href'))!.split('/').pop()!;
	if (step) {
		const res = await page.request.post(`/app/ideas/${id}?/addStep`, {
			form: { id, text: step },
			headers: { origin: 'http://localhost:5173' }
		});
		expect(res.ok()).toBe(true);
	}
	if (days > 0) await backdateIdea(id, days);
	return id;
}

test('the bell counts reminders, opens ideas and dismisses them', async ({ page }) => {
	await signUp(page, { name: 'Ringer', email: uniqueEmail(), password: 'Correct-horse-7' });
	await open(page);
	await expect(page.getByTestId('bell-count')).toHaveCount(0);
	await bell(page).click();
	await expect(panel(page).getByText('Nothing right now.')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(panel(page)).toBeHidden();
	await expect(bell(page)).toBeFocused();

	await building(page, 'Quiet one', 14, 'Carry on');
	await building(page, 'Stepless', 2);
	await building(page, 'Nearly there', 0, 'Last thing');
	await open(page);
	await expect(page.getByTestId('bell-count')).toHaveText('2');

	// Ticking the last step brings up a reminder without a reload.
	await column(page, 'Next steps').getByRole('button', { name: 'Mark done: Last thing' }).click();
	await expect(page.getByTestId('bell-count')).toHaveText('3');
	await bell(page).click();
	const rows = panel(page).getByRole('listitem');
	await expect(rows).toHaveText([
		/Nearly there\s*Every step is done\. Ready to ship it\?/,
		/Quiet one\s*Quiet for 2 weeks/,
		/Stepless\s*No next step yet/
	]);

	// Dismissing keeps the list open, and the idea stays as it was.
	await panel(page).getByRole('button', { name: 'Dismiss: Quiet one' }).click();
	await expect(rows).toHaveCount(2);
	await expect(page.getByTestId('bell-count')).toHaveText('2');
	await expect(column(page, 'Pick up again').getByText('Quiet one')).toBeVisible();

	await rows.getByRole('link', { name: 'Stepless' }).click();
	await expect(page).toHaveURL(/\/app\/ideas\/[^/]+#newStep$/);
	await expect(panel(page)).toBeHidden();

	await bell(page).click();
	await panel(page).getByRole('button', { name: 'Dismiss all' }).click();
	await expect(panel(page).getByText('Nothing right now.')).toBeVisible();
	await page.reload();
	await expect(bell(page)).toBeVisible();
	await expect(page.getByTestId('bell-count')).toHaveCount(0);
});

test('dismissing keeps a name being typed on the profile', async ({ page }) => {
	await signUp(page, { name: 'Ringer', email: uniqueEmail(), password: 'Correct-horse-7' });
	await open(page);
	await building(page, 'Stuck', 9);
	await open(page, '/app/profile');
	await page.getByRole('button', { name: 'Edit name' }).click();
	const name = page.getByLabel('Name', { exact: true });
	await name.fill('Half typed');
	await bell(page).click();
	await panel(page).getByRole('button', { name: 'Dismiss: Stuck' }).click();
	await expect(page.getByTestId('bell-count')).toHaveCount(0);
	await expect(name).toHaveValue('Half typed');
});

test('a failed dismiss says so and keeps the reminder', async ({ page }) => {
	await signUp(page, { name: 'Ringer', email: uniqueEmail(), password: 'Correct-horse-7' });
	await open(page);
	await building(page, 'Stuck', 9);
	await open(page);
	await page.route('**/app/notices', (r) => r.abort());
	await bell(page).click();
	await panel(page).getByRole('button', { name: 'Dismiss: Stuck' }).click();
	await expect(panel(page).getByRole('alert')).toHaveText("Couldn't dismiss. Try again.");
	await expect(panel(page).getByRole('listitem')).toHaveCount(1);
});

test('the list fits a small phone', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await signUp(page, { name: 'Ringer', email: uniqueEmail(), password: 'Correct-horse-7' });
	await open(page, '/app/list');
	await bell(page).click();
	const box = (await panel(page).boundingBox())!;
	expect(box.x).toBeGreaterThanOrEqual(0);
	expect(box.x + box.width).toBeLessThanOrEqual(320);
});

test('without JavaScript the bell still opens and dismisses', async ({ page, browser }) => {
	await signUp(page, { name: 'Ringer', email: uniqueEmail(), password: 'Correct-horse-7' });
	await open(page);
	await building(page, 'Plain', 9);
	const context = await browser.newContext({
		javaScriptEnabled: false,
		storageState: await page.context().storageState()
	});
	const plain = await context.newPage();
	await plain.goto('http://localhost:5173/app/list');
	await bell(plain).click();
	await panel(plain).getByRole('button', { name: 'Dismiss: Plain' }).click();
	await expect(plain).toHaveURL('http://localhost:5173/app/list');
	await expect(plain.getByTestId('bell-count')).toHaveCount(0);
	await context.close();
});
