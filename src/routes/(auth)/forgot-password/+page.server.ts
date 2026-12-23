import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { emailEnabled, emailSavedOnly } from '#lib/server/email.ts';

export const load: PageServerLoad = () => {
	if (!emailEnabled) error(404, 'Not found');
	return { emailSavedOnly };
};
