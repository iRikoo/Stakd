/**
 * Friendly copy for Better Auth errors.
 *
 * Codes verified against the installed better-auth 1.7.31:
 * - `USER_ALREADY_EXISTS`, `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` (sign-up with a used email,
 *   HTTP 422), `INVALID_EMAIL_OR_PASSWORD` (sign-in, HTTP 401), `PASSWORD_TOO_SHORT`:
 *   `BASE_ERROR_CODES` in node_modules/@better-auth/core/dist/error/codes.mjs, thrown from
 *   node_modules/better-auth/dist/api/routes/sign-up.mjs and sign-in.mjs.
 * - `account_not_linked`: node_modules/better-auth/dist/oauth2/link-account.mjs returns the error
 *   "account not linked" when linking is disabled and the email already exists;
 *   node_modules/better-auth/dist/api/routes/callback.mjs turns it into `account_not_linked`
 *   and appends `error=account_not_linked` to `errorCallbackURL`.
 * - `INVALID_TOKEN` (HTTP 400): a used or expired reset link, from dist/api/routes/password.mjs.
 * - `INVALID_PASSWORD` (HTTP 400): wrong current password, from dist/api/routes/update-user.mjs.
 * - `PASSWORD_TOO_WEAK` and `INVALID_NAME` are ours, from the `before` hook in src/lib/server/auth.ts.
 * - HTTP 429 comes from the rate limiter (node_modules/better-auth/dist/api/rate-limiter/index.mjs)
 *   and carries no code, only a status.
 */

export type AuthError = {
	status?: number;
	code?: string;
	message?: string;
} | null;

const LINKING_CONFLICT_CODE = 'account_not_linked';

const RATE_LIMITED = 'Too many attempts. Try again in a minute.';
const LINKING_CONFLICT = 'This email already has an account. Sign in with your password.';
const GENERIC = 'Something went wrong. Try again.';
const DEAD_LINK = 'This link has expired or was already used. Ask for a new one.';
const GOOGLE_FAILED = "Google sign-in didn't work. Try again.";

const byCode: Record<string, string> = {
	USER_ALREADY_EXISTS: 'That email is already used. Sign in instead.',
	USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'That email is already used. Sign in instead.',
	INVALID_EMAIL_OR_PASSWORD: 'Wrong email or password.',
	INVALID_PASSWORD: 'Your current password is wrong.',
	PASSWORD_TOO_SHORT: 'Use at least 8 characters.',
	PASSWORD_TOO_LONG: 'Use no more than 128 characters.',
	PASSWORD_TOO_WEAK:
		'Use at least 8 characters, with an uppercase letter, a lowercase letter, a number and a special character.',
	INVALID_NAME: 'Enter a name of up to 255 characters.',
	INVALID_TOKEN: DEAD_LINK,
	[LINKING_CONFLICT_CODE]: LINKING_CONFLICT,
	ACCOUNT_NOT_LINKED: LINKING_CONFLICT
};

export function authErrorMessage(error: AuthError): string {
	if (!error) return GENERIC;
	if (error.status === 429) return RATE_LIMITED;
	return (error.code && Object.hasOwn(byCode, error.code) && byCode[error.code]) || GENERIC;
}

/** Message for `/login?error=...` after Google sign-in fails; `values` are all `error` params. */
export function googleErrorMessage(values: string[]): string | null {
	if (values.length === 0) return null;
	return values.includes(LINKING_CONFLICT_CODE) ? LINKING_CONFLICT : GOOGLE_FAILED;
}
