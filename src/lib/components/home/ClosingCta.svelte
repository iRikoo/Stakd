<script lang="ts">
	import { page } from '$app/state';
</script>

<section class="bg-base-200 px-6 py-24 text-center sm:py-32">
	<h2
		class="text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance"
	>
		Your next idea is waiting
	</h2>
	<div class="mt-8 flex justify-center">
		{#if page.data.user}
			<a class="btn btn-primary h-12 px-6 text-[1.0625rem] font-medium" href="/app">
				Open your board
			</a>
		{:else}
			<a class="btn btn-primary h-12 px-6 text-[1.0625rem] font-medium" href="/signup">
				Create your account
			</a>
		{/if}
	</div>
</section>
