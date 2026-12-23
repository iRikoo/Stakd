<script lang="ts">
	import ErrorMessage from '#lib/components/ErrorMessage.svelte';
	import HomeNav from '#lib/components/home/HomeNav.svelte';
	import SiteFooter from '#lib/components/home/SiteFooter.svelte';
</script>

<div
	class="bg-base-100 text-base-content flex min-h-screen flex-col text-[1.0625rem] leading-[1.47]"
>
	<HomeNav />
	<main class="grid flex-1 place-items-center">
		<ErrorMessage />
	</main>
	<SiteFooter />
</div>
