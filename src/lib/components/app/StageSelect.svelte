<script lang="ts">
	import { STAGES, STAGE_LABELS } from '#lib/stages.ts';
	import type { Stage } from '#lib/types.ts';

	let {
		name = 'stage',
		value,
		disabled = false,
		compact = false
	}: { name?: string; value: Stage; disabled?: boolean; compact?: boolean } = $props();
</script>

<select
	class="select {compact
		? 'select-xs w-auto shrink-0 text-secondary hover:bg-base-300 hover:text-base-content h-6 min-h-0 rounded-lg border-0 bg-transparent ps-1.5 pe-5 [background-position:calc(100%-10px)_calc(1px+50%),calc(100%-6.1px)_calc(1px+50%)] text-xs shadow-none transition-colors'
		: 'select-sm bg-base-100 w-32 rounded-full border-0'}"
	{name}
	{disabled}
	aria-label="Stage"
	onchange={(e) => e.currentTarget.form?.requestSubmit()}
>
	{#each STAGES as s (s)}
		<option value={s} selected={s === value}>{STAGE_LABELS[s]}</option>
	{/each}
</select>
<noscript><button class="btn btn-sm rounded-full" type="submit">Save</button></noscript>
