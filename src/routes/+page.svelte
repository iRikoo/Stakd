<script lang="ts">
	import BoardPreview from '#lib/components/home/BoardPreview.svelte';
	import ClosingCta from '#lib/components/home/ClosingCta.svelte';
	import FeatureGrid from '#lib/components/home/FeatureGrid.svelte';
	import Hero from '#lib/components/home/Hero.svelte';
	import HomeNav from '#lib/components/home/HomeNav.svelte';
	import SiteFooter from '#lib/components/home/SiteFooter.svelte';
</script>

<svelte:head>
	<title>Notes Tracker</title>
	<meta
		name="description"
		content="A private workspace that moves each project idea through clear stages, so nothing good gets lost along the way."
	/>
</svelte:head>

<div class="bg-base-100 text-base-content min-h-screen overflow-x-clip text-[17px] leading-[1.47]">
	<HomeNav />
	<main id="top">
		<Hero />
		<BoardPreview />
		<FeatureGrid />
		<ClosingCta />
	</main>
	<SiteFooter />
</div>
