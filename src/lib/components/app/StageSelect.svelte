<script lang="ts">
	import { STAGES, STAGE_LABELS } from '#lib/stages.ts';
	import type { Stage } from '#lib/types.ts';

	let {
		name = 'stage',
		value,
		disabled = false
	}: { name?: string; value: Stage; disabled?: boolean } = $props();
</script>

<select
	class="select select-sm bg-base-100 rounded-full border-0"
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
