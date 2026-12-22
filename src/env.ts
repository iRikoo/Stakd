import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'The database connection string.' },
	NOTES_KEY: {
		description:
			'Encrypts what users write. 32 random bytes in base64url. If it is lost, their notes cannot be read.'
	},
	ORIGIN: {
		description: 'The app origin (base URL), e.g. `http://localhost:5173`.'
	},
	BETTER_AUTH_SECRET: {
		description:
			'Secret used to sign tokens. For production use 32 characters generated with high entropy. See [Better Auth installation](https://www.better-auth.com/docs/installation).'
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
