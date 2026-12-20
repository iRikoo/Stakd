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
