import {
	ORIGIN,
	BETTER_AUTH_SECRET,
	GOOGLE_CLIENT_ID,
	GOOGLE_CLIENT_SECRET
} from '$app/env/private';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { passwordOk, passwordProblem } from '#lib/password.ts';
import { db } from '#lib/server/db/index.ts';
import { emailEnabled, sendEmail } from './email.ts';
import { resetEmail } from './reset-email.ts';

export const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

// Every endpoint that sets a password, and the field it arrives in.
const NEW_PASSWORD_FIELD: Record<string, string> = {
	'/sign-up/email': 'password',
	'/reset-password': 'newPassword',
	'/change-password': 'newPassword',
	'/set-password': 'newPassword'
};

export const auth = betterAuth({
	baseURL: ORIGIN,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'mysql' }),
	emailAndPassword: {
		enabled: true,
		resetPasswordTokenExpiresIn: 60 * 60,
		revokeSessionsOnPasswordReset: true,
		sendResetPassword: emailEnabled
			? ({ user, url }) => sendEmail(user.email, resetEmail(url))
			: undefined
	},
	// Hashed, so a copy of the database can't be used to reset someone's password.
	verification: { storeIdentifier: 'hashed' },
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			const field = NEW_PASSWORD_FIELD[ctx.path];
			if (!field) return;
			const password = ctx.body?.[field];
			if (passwordOk(password)) return;
			throw new APIError('BAD_REQUEST', {
				code: 'PASSWORD_TOO_WEAK',
				message: passwordProblem(String(password ?? '')) ?? 'Invalid password'
			});
		})
	},
	socialProviders: googleEnabled
		? { google: { clientId: GOOGLE_CLIENT_ID!, clientSecret: GOOGLE_CLIENT_SECRET! } }
		: {},
	account: { accountLinking: { enabled: false } },
	rateLimit: { enabled: true, storage: 'database' },
	plugins: [
		sveltekitCookies(getRequestEvent) // make sure this is the last plugin in the array
	]
});
