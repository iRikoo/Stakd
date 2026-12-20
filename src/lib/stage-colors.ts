import type { Stage } from '#lib/stages.ts';

/** Stage dot colours, defined once. Building follows the theme's primary. */
export const stageColor: Record<Stage, string> = {
	idea: '#8e8e93',
	exploring: '#ff9f0a',
	planned: '#af52de',
	building: 'var(--color-primary)',
	shipped: '#34c759',
	parked: '#636366'
};
