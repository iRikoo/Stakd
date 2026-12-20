/** Set once the user dismisses the board's welcome card. Read on the server so it never flashes. */
export const GUIDE_COOKIE = 'guide';

export function guideSeen(v: string | undefined | null): boolean {
	return v === 'seen';
}
