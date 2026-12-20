import type { Stage } from '#lib/stages.ts';

/** "12 ideas · 3 building · 2 shipped": the total always shows, zero parts are left out. */
export function boardSummary(ideas: readonly { stage: Stage }[]): string {
	const total = ideas.length;
	const building = ideas.filter((i) => i.stage === 'building').length;
	const shipped = ideas.filter((i) => i.stage === 'shipped').length;
	const parts = [`${total} ${total === 1 ? 'idea' : 'ideas'}`];
	if (building > 0) parts.push(`${building} building`);
	if (shipped > 0) parts.push(`${shipped} shipped`);
	return parts.join(' · ');
}
