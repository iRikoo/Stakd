import type { PageServerLoad } from './$types';
import { googleEnabled } from '#lib/server/auth.ts';

export const load: PageServerLoad = () => ({ googleEnabled });
