<script lang="ts">
	import type { MouseEventHandler } from 'svelte/elements';
	import Icon from './Icon.svelte';

	let {
		href,
		label,
		onclick
	}: { href: string; label: string; onclick?: MouseEventHandler<HTMLAnchorElement> } = $props();
</script>

<a
	class="text-secondary hover:text-base-content group -ml-1 inline-flex items-center gap-1 rounded-lg pr-1 text-sm transition-colors"
	{href}
	{onclick}
>
	<Icon name="back" class="size-4 transition-transform group-hover:-translate-x-0.5" />{label}
</a>
