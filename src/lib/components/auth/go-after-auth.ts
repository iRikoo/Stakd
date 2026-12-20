import { goto } from '$app/navigation';
import { safeRedirect } from '#lib/safe-redirect.ts';

/**
 * Leave the auth page for the (sanitised) `redirectTo` target, refreshing all data.
 * SvelteKit's `goto` rejects with `navigation_route_missing` when the path has no client
 * route (e.g. `/app/x` before that page exists), so fall back to a full navigation then.
 */
export async function goAfterAuth(redirectTo: string | null): Promise<void> {
	const target = safeRedirect(redirectTo);
	try {
		await goto(target, { invalidateAll: true });
	} catch {
		window.location.assign(target);
	}
}
