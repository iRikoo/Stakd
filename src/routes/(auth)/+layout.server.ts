import type { LayoutServerLoad } from './$types';
import { googleEnabled } from '#lib/server/auth.ts';
import { emailEnabled } from '#lib/server/email.ts';

export const load: LayoutServerLoad = () => ({ googleEnabled, emailEnabled });
