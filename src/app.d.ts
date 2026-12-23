import type { User, Session } from 'better-auth';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		interface Locals {
			user?: User;
			session?: Session;
		}

		// interface Error {}
		// interface PageData {}
		interface PageState {
			/** Set when arriving on the landing page right after deleting an account. */
			accountDeleted?: boolean;
		}
		// interface Platform {}
	}
}

export {};
