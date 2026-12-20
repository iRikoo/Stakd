<script lang="ts">
	import AppShell from '#lib/components/app/AppShell.svelte';

	let { data, children } = $props();
</script>

<AppShell userName={data.user.name} theme={data.theme}>
	{@render children()}
</AppShell>
