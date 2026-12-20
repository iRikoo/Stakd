import type { Page } from '@playwright/test';

export function uniqueEmail(): string {
	return `e2e+${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
}

export async function signUp(
	page: Page,
	user: { name: string; email: string; password: string }
): Promise<void> {
	const res = await page.request.post('/api/auth/sign-up/email', { data: user });
	if (!res.ok()) throw new Error(`sign-up failed: ${res.status()} ${await res.text()}`);
}
