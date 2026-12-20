<script lang="ts">
	import BoardPreview from '#lib/components/home/BoardPreview.svelte';
	import ClosingCta from '#lib/components/home/ClosingCta.svelte';
	import FeatureGrid from '#lib/components/home/FeatureGrid.svelte';
	import Hero from '#lib/components/home/Hero.svelte';
	import HomeShell from '#lib/components/home/HomeShell.svelte';
</script>

<svelte:head>
	<title>Notes Tracker</title>
	<meta
		name="description"
		content="A private workspace that moves each project idea through clear stages, so nothing good gets lost along the way."
	/>
</svelte:head>

<HomeShell>
	<Hero />
	<BoardPreview />
	<FeatureGrid />
	<ClosingCta />
</HomeShell>
