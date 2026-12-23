<script lang="ts">
	import { page } from '$app/state';
	import BoardPreview from '#lib/components/home/BoardPreview.svelte';
	import ClosingCta from '#lib/components/home/ClosingCta.svelte';
	import FeatureGrid from '#lib/components/home/FeatureGrid.svelte';
	import Hero from '#lib/components/home/Hero.svelte';
	import HomeShell from '#lib/components/home/HomeShell.svelte';
	import Splash from '#lib/components/home/Splash.svelte';
	import StageStory from '#lib/components/home/StageStory.svelte';
</script>

<svelte:head>
	<title>StackNote</title>
	<meta
		name="description"
		content="A private workspace that moves each project idea through clear stages, so nothing good gets lost along the way."
	/>
</svelte:head>

<HomeShell>
	{#if page.state.accountDeleted}
		<p role="status" class="bg-base-200 mx-5 mt-4 rounded-2xl px-5 py-4 text-center">
			Your account and everything in it has been deleted.
		</p>
	{/if}
	<Splash />
	<Hero />
	<BoardPreview />
	<StageStory />
	<FeatureGrid />
	<ClosingCta />
</HomeShell>
