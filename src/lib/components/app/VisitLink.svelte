<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';

	// Opens an idea's own link. The server only stores http and https addresses.
	let { title, link }: { title: string; link: string } = $props();
</script>

<a
	class="text-secondary hover:text-primary -m-1 grid size-6 shrink-0 place-items-center rounded-md transition-colors"
	href={link}
	target="_blank"
	rel="external noopener noreferrer"
	draggable="false"
	title={link}
	aria-label="Visit {title} (opens in a new tab)"
>
	<Icon name="external" class="size-3.5" />
</a>
