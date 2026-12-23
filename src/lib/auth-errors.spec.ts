import { describe, expect, it } from 'vitest';
import { authErrorMessage, googleErrorMessage } from './auth-errors';

describe('authErrorMessage', () => {
	it('maps 429 to the rate-limit message, whatever the code', () => {
		expect(authErrorMessage({ status: 429 })).toBe('Too many attempts. Try again in a minute.');
		expect(authErrorMessage({ status: 429, code: 'INVALID_EMAIL_OR_PASSWORD' })).toBe(
			'Too many attempts. Try again in a minute.'
		);
	});

	it.each(['USER_ALREADY_EXISTS', 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'])(
		'maps %s to the email-already-used message',
		(code) => {
			expect(authErrorMessage({ status: 422, code })).toBe(
				'That email is already used. Sign in instead.'
			);
		}
	);

	it('maps a wrong password', () => {
		expect(authErrorMessage({ status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' })).toBe(
			'Wrong email or password.'
		);
	});

	it('maps a short password', () => {
		expect(authErrorMessage({ status: 400, code: 'PASSWORD_TOO_SHORT' })).toBe(
			'Use at least 8 characters.'
		);
	});

	it.each(['account_not_linked', 'ACCOUNT_NOT_LINKED'])('maps linking conflict %s', (code) => {
		expect(authErrorMessage({ code })).toBe(
			'This email already has an account. Sign in with your password.'
		);
	});

	it.each([null, {}, { status: 500 }, { code: 'SOMETHING_NEW', message: 'raw server text' }])(
		'falls back for %j',
		(error) => {
			expect(authErrorMessage(error)).toBe('Something went wrong. Try again.');
		}
	);
});

describe('googleErrorMessage', () => {
	it('shows the linking message when Better Auth appended account_not_linked', () => {
		expect(googleErrorMessage(['google', 'account_not_linked'])).toBe(
			'This email already has an account. Sign in with your password.'
		);
	});

	it.each([['google'], ['google', 'access_denied'], ['state_mismatch']])(
		'shows the generic message for %j',
		(...values) => {
			expect(googleErrorMessage(values)).toBe("Google sign-in didn't work. Try again.");
		}
	);

	it('shows nothing when there is no error', () => {
		expect(googleErrorMessage([])).toBeNull();
	});
});

it('explains weak passwords and dead reset links', () => {
	expect(authErrorMessage({ status: 400, code: 'PASSWORD_TOO_WEAK' })).toContain('uppercase');
	expect(authErrorMessage({ status: 400, code: 'INVALID_TOKEN' })).toContain('Ask for a new one');
});

it('explains a wrong current password', () => {
	expect(authErrorMessage({ status: 400, code: 'INVALID_PASSWORD' })).toBe(
		'Your current password is wrong.'
	);
});
