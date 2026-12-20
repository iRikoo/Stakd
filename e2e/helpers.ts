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

/**
 * A random client address for the `x-forwarded-for` header. Better Auth keys its
 * rate limit by client IP and path (sign-in/sign-up: 3 per 10 s), so giving each
 * test its own address keeps one test's attempts from spending another's window.
 * The limit itself stays on.
 */
export function uniqueClientIp(): string {
	const octet = () => 1 + Math.floor(Math.random() * 254);
	return `10.${octet()}.${octet()}.${octet()}`;
}
