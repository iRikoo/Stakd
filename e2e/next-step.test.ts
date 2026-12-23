import { expect, test, type Page } from '@playwright/test';
import { backdateIdea } from './db';
import { signUp, uniqueClientIp, uniqueEmail } from './helpers';
import { addIdeaUi } from './ui';

test.beforeEach(async ({ context }) => {
	await context.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueClientIp() });
});

const column = (page: Page, name: string) => page.getByRole('region', { name, exact: true });

async function newUser(page: Page) {
	await signUp(page, { name: 'Stepper', email: uniqueEmail(), password: 'Correct-horse-7' });
	await page.goto('/app');
	await page.waitForLoadState('networkidle');
}

const noSteps = 'Add a step to an idea in Building and it shows up here.';
const noneQuiet =
	"Ideas you're exploring, planning or building show up here after a week without changes.";

/** Adds an idea, moves it to a stage and returns its id. */
async function addAt(page: Page, title: string, stage: string, column_: string): Promise<string> {
	await addIdeaUi(page, title);
	await column(page, 'Idea').getByRole('combobox').selectOption(stage);
	const link = column(page, column_).getByRole('link', { name: title, exact: true });
	await expect(link).toBeVisible();
	return (await link.getAttribute('href'))!.split('/').pop()!;
}

test('add a next step on the card, tick it off and add the following one', async ({ page }) => {
	await newUser(page);
	await addIdeaUi(page, 'Quiet by default');
	await expect(column(page, 'Idea').getByText('Add a next step')).toHaveCount(0);

	await column(page, 'Idea').getByRole('combobox').selectOption('building');
	const card = column(page, 'Building').getByRole('listitem');
	await card.getByRole('link', { name: 'Add a next step' }).click();
	const input = card.getByRole('textbox', { name: 'Next step' });
	await expect(input).toBeFocused();
	await input.fill('Sketch the login screen');
	await input.press('Enter');
	await expect(card.getByText('Sketch the login screen')).toBeVisible();

	await card.getByRole('button', { name: 'Mark next step done' }).click();
	await expect(card.getByPlaceholder("What's next?")).toBeFocused();
	await card.getByPlaceholder("What's next?").fill('Write the copy');
	await card.getByRole('button', { name: 'Save' }).click();
	await expect(card.getByText('Write the copy')).toBeVisible();

	await page.reload();
	await expect(card.getByText('Write the copy')).toBeVisible();
	await expect(card.getByText('Sketch the login screen')).toHaveCount(0);
});

test('escape leaves the next step as it was', async ({ page }) => {
	await newUser(page);
	await addAt(page, 'Keep me', 'planned', 'Planned');
	const card = column(page, 'Planned').getByRole('listitem');
	await card.getByRole('link', { name: 'Add a next step' }).click();
	await card.getByRole('textbox', { name: 'Next step' }).fill('Never saved');
	await page.keyboard.press('Escape');
	await expect(card.getByRole('link', { name: 'Add a next step' })).toBeVisible();
});

test('steps on the edit page feed the card, and search finds them', async ({ page }) => {
	await newUser(page);
	const id = await addAt(page, 'Garden', 'planned', 'Planned');
	await page.goto(`/app/ideas/${id}`);
	await page.waitForLoadState('networkidle');
	await page.getByLabel('Title').fill('Garden plan');
	const add = page.getByRole('textbox', { name: 'New step' });
	for (const step of ['Order seeds', 'Dig the beds', 'Plant']) {
		await add.fill(step);
		await add.press('Enter');
		await expect(page.getByRole('textbox', { name: `Step: ${step}` })).toBeVisible();
		await expect(add).toHaveValue('');
	}
	await page.getByRole('button', { name: 'Mark done: Order seeds' }).click();
	await expect(page.getByTestId('steps-progress')).toHaveText('1 of 3 done');
	await page.getByRole('button', { name: 'Remove step: Plant' }).click();
	await expect(page.getByTestId('steps-progress')).toHaveText('1 of 2 done');
	const dig = page.getByRole('textbox', { name: 'Step: Dig the beds' });
	await dig.fill('Dig two beds');
	await dig.press('Enter');
	await expect(page.getByRole('textbox', { name: 'Step: Dig two beds' })).toBeVisible();
	// Steps save on their own and leave the unsaved title alone.
	await expect(page.getByLabel('Title')).toHaveValue('Garden plan');

	await page.goto('/app?q=seeds');
	const card = column(page, 'Planned').getByRole('listitem');
	await expect(card.getByText('Dig two beds')).toBeVisible();
	await expect(card.getByText('1/2')).toBeVisible();
});

test('ticking a step on the card brings up the following one', async ({ page }) => {
	await newUser(page);
	const id = await addAt(page, 'Game', 'building', 'Building');
	for (const text of ['Draw sprites', 'Add sound']) {
		const res = await page.request.post(`/app/ideas/${id}?/addStep`, {
			form: { id, text },
			headers: { origin: 'http://localhost:5173' }
		});
		expect(res.ok()).toBe(true);
	}
	await page.reload();
	await page.waitForLoadState('networkidle');
	const card = column(page, 'Building').getByRole('listitem');
	await card.getByRole('button', { name: 'Mark next step done' }).click();
	await expect(card.getByText('Add sound')).toBeVisible();
	await expect(card.getByRole('textbox')).toHaveCount(0);
	await card.getByRole('button', { name: 'Mark next step done' }).click();
	await expect(card.getByPlaceholder("What's next?")).toBeFocused();
});

test('the lists under the board wait for the first idea', async ({ page }) => {
	await newUser(page);
	await expect(column(page, 'Next steps')).toHaveCount(0);
	await expect(column(page, 'Pick up again')).toHaveCount(0);
	await addIdeaUi(page, 'First');
	await expect(column(page, 'Next steps').getByText(noSteps)).toBeVisible();
	await expect(column(page, 'Pick up again').getByText(noneQuiet)).toBeVisible();
});

test('quiet ideas show under the board and can be parked', async ({ page }) => {
	await newUser(page);
	const old = await addAt(page, 'Forgotten', 'building', 'Building');
	await addAt(page, 'Fresh', 'planned', 'Planned');
	const section = column(page, 'Pick up again');
	await expect(section.getByText(noneQuiet)).toBeVisible();

	await backdateIdea(old, 12);
	await page.goto('/app?q=forgotten');
	await expect(column(page, 'Building').getByText('Forgotten')).toBeVisible();
	await expect(section).toHaveCount(0);

	await page.goto('/app');
	await page.waitForLoadState('networkidle');
	await expect(section.getByRole('listitem')).toHaveCount(1);
	await expect(section.getByText(noneQuiet)).toHaveCount(0);
	await expect(section.getByText('Building · Quiet for 12 days')).toBeVisible();
	await section.getByRole('button', { name: 'Park it: Forgotten' }).click();
	await expect(column(page, 'Parked').getByText('Forgotten')).toBeVisible();
	await expect(section.getByText(noneQuiet)).toBeVisible();
});

test('next steps lists one step per building idea and ticks through them', async ({ page }) => {
	await newUser(page);
	const section = column(page, 'Next steps');
	const add = async (id: string, text: string) => {
		const res = await page.request.post(`/app/ideas/${id}?/addStep`, {
			form: { id, text },
			headers: { origin: 'http://localhost:5173' }
		});
		expect(res.ok()).toBe(true);
	};
	const game = await addAt(page, 'Game', 'building', 'Building');
	const old = await addAt(page, 'Old blog', 'building', 'Building');
	const trip = await addAt(page, 'Trip', 'planned', 'Planned');
	await expect(section.getByText(noSteps)).toBeVisible();
	await add(game, 'Draw sprites');
	await add(game, 'Add sound');
	await add(old, 'Pick a theme');
	await add(trip, 'Book a train');

	await page.reload();
	await page.waitForLoadState('networkidle');
	const rows = section.getByRole('listitem');
	await expect(rows).toHaveCount(2);
	await expect(section.getByText(noSteps)).toHaveCount(0);
	await expect(section.getByText('Book a train')).toHaveCount(0);

	// Once an idea goes quiet it is under Pick up again only.
	await backdateIdea(old, 12);
	await page.reload();
	await page.waitForLoadState('networkidle');
	await expect(rows).toHaveCount(1);
	await expect(column(page, 'Pick up again').getByText('Pick a theme')).toBeVisible();

	await section.getByRole('button', { name: 'Mark done: Draw sprites' }).click();
	await expect(section.getByText('Add sound')).toBeVisible();
	await expect(column(page, 'Building').getByText('Add sound')).toBeVisible();
	await section.getByRole('button', { name: 'Mark done: Add sound' }).click();
	await expect(section.getByText(noSteps)).toBeVisible();

	await page.goto('/app?q=game');
	await expect(section).toHaveCount(0);
});

test("another user's idea can't be given a next step", async ({ page, browser }) => {
	await newUser(page);
	const id = await addAt(page, 'Mine', 'planned', 'Planned');
	const other = await browser.newContext({
		extraHTTPHeaders: { 'x-forwarded-for': uniqueClientIp() }
	});
	const intruder = await other.newPage();
	await newUser(intruder);
	const res = await intruder.request.post('/app?/addStep', {
		form: { id, text: 'Hacked' },
		headers: { origin: 'http://localhost:5173' }
	});
	expect(res.status()).toBe(404);
	await other.close();
	await page.reload();
	await expect(page.getByText('Hacked')).toHaveCount(0);
});

test.describe('no JS', () => {
	test.use({ javaScriptEnabled: false });
	test('ticking off works, and the add link opens the edit page', async ({ page }) => {
		await signUp(page, { name: 'Plain', email: uniqueEmail(), password: 'Correct-horse-7' });
		await page.goto('/app');
		await page.getByPlaceholder('Add an idea…').fill('Plain idea');
		await page.getByPlaceholder('Add an idea…').press('Enter');
		await page.getByRole('link', { name: 'Plain idea' }).click();
		await page.getByLabel('Stage').selectOption('planned');
		await page.getByRole('button', { name: 'Save changes' }).click();
		await page.getByRole('textbox', { name: 'New step' }).fill('Do the thing');
		await page.getByRole('button', { name: 'Add', exact: true }).click();
		await expect(page.getByTestId('steps-progress')).toHaveText('0 of 1 done');
		await page.goto('/app');
		await page.getByRole('button', { name: 'Mark next step done' }).click();
		await page.getByRole('link', { name: 'Add a next step' }).click();
		await expect(page).toHaveURL(/\/app\/ideas\/.+#newStep$/);
	});
});
