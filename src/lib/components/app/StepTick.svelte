<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';

	// The round tick box in front of a step. Submits the form it sits in.
	let {
		done = false,
		label,
		disabled = false
	}: { done?: boolean; label: string; disabled?: boolean } = $props();
</script>

<button
	class="group/tick -m-1.5 grid size-[1.875rem] shrink-0 place-items-center"
	type="submit"
	aria-label={label}
	title={done ? 'Mark not done' : 'Mark done'}
	{disabled}
>
	<span
		class="grid size-4 place-items-center rounded-full border-[1.5px] transition-colors {done
			? 'border-primary bg-primary text-primary-content'
			: 'border-secondary group-hover/tick:border-primary group-hover/tick:text-primary text-transparent'}"
	>
		<Icon name="check" class="size-2.5" stroke={4} />
	</span>
</button>
