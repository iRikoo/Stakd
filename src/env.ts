import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'The database connection string.' },
	NOTES_KEY: {
		description:
			'Encrypts what users write. 32 random bytes in base64url. If it is lost, their notes cannot be read.'
	},
	ORIGIN: {
		// Without it, password reset links would be built from whatever address a request claims.
		schema: (value) => {
			if (!value || !URL.canParse(value)) {
				throw new Error('Set ORIGIN to the address of the site, like https://example.com');
			}
			return new URL(value).origin;
		},
		description: 'The app origin (base URL), e.g. `http://localhost:5173`.'
	},
	BETTER_AUTH_SECRET: {
		description:
			'Secret used to sign tokens. For production use 32 characters generated with high entropy. See [Better Auth installation](https://www.better-auth.com/docs/installation).'
	},
	SMTP_USER: {
		schema: (value) => value?.trim() || undefined,
		description: 'Account that sends emails. Email is on only when this and SMTP_PASSWORD are set.'
	},
	SMTP_PASSWORD: {
		schema: (value) => value?.trim() || undefined,
		description: 'Password for SMTP_USER. For Gmail, an app password.'
	},
	SMTP_HOST: {
		schema: (value) => value?.trim() || undefined,
		description: 'Email server. Defaults to Gmail.'
	},
	SMTP_PORT: {
		schema: (value) => value?.trim() || undefined,
		description: 'Email server port. Defaults to 465.'
	},
	EMAIL_FROM: {
		schema: (value) => value?.trim() || undefined,
		description: 'Sender, e.g. `Stakd <hello@example.com>`. Defaults to SMTP_USER.'
	},
	GOOGLE_CLIENT_ID: {
		schema: (value) => value?.trim() || undefined,
		description:
			'Google OAuth client ID. Google sign-in is enabled only when both Google vars are set.'
	},
	GOOGLE_CLIENT_SECRET: {
		schema: (value) => value?.trim() || undefined,
		description: 'Google OAuth client secret.'
	}
});
