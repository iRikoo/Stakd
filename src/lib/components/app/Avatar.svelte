<script lang="ts">
	let { name, class: className }: { name: string; class: string } = $props();

	// Spread, so an emoji or accented first character isn't cut in half.
	const initial = $derived([...name.trim()][0]?.toUpperCase() ?? '?');
</script>

<span
	class="bg-primary/15 text-base-content grid shrink-0 place-items-center rounded-full font-semibold {className}"
	aria-hidden="true"
>
	{initial}
</span>
