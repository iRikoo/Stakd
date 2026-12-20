import type { LayoutServerLoad } from './$types';
import { googleEnabled } from '#lib/server/auth.ts';

export const load: LayoutServerLoad = () => ({ googleEnabled });
