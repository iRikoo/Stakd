import { expect, type Page } from '@playwright/test';

/** Creates a project through the Projects page and returns its id. */
export async function createProjectUi(page: Page, name: string): Promise<string> {
	await page.goto('/app/projects');
	await page.waitForLoadState('networkidle');
	await page.getByPlaceholder('New project name').fill(name);
	await page.getByRole('button', { name: 'Create', exact: true }).click();
	const link = page.getByRole('link', { name });
	await expect(link).toBeVisible();
	return (await link.getAttribute('href'))!.split('/').pop()!;
}

/** Adds an idea with the quick-add box on the current page and waits for it to show. */
export async function addIdeaUi(page: Page, title: string): Promise<void> {
	const input = page.getByPlaceholder('Add an idea…');
	await input.fill(title);
	await input.press('Enter');
	await expect(page.getByRole('link', { name: title, exact: true })).toBeVisible();
	await expect(input).toHaveValue('');
}
