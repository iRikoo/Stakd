export const STAGES = ['idea', 'exploring', 'planned', 'building', 'shipped', 'parked'] as const;

export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
	idea: 'Idea',
	exploring: 'Exploring',
	planned: 'Planned',
	building: 'Building',
	shipped: 'Shipped',
	parked: 'Parked'
};

export function isStage(v: unknown): v is Stage {
	return typeof v === 'string' && (STAGES as readonly string[]).includes(v);
}
