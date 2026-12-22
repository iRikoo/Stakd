<script lang="ts">
	import { page } from '$app/state';

	// What went wrong and the way out, for every error page.
	const missing = $derived(page.status === 404);
	const thing = $derived(
		page.route.id === '/app/ideas/[id]'
			? 'idea'
			: page.route.id === '/app/projects/[id]'
				? 'project'
				: 'page'
	);
	const title = $derived(missing ? `This ${thing} isn't here` : 'Something went wrong');
	const text = $derived(
		!missing
			? 'It is a problem on our side. Try again in a moment.'
			: thing === 'page'
				? 'The link may be wrong, or the page may have moved.'
				: 'It may have been deleted, or the link may be wrong.'
	);
</script>

<svelte:head>
	<title>{title} · StackNote</title>
</svelte:head>

<div class="mx-auto flex max-w-xl flex-col items-center px-5 py-16 text-center sm:py-24">
	<p class="text-secondary text-sm tabular-nums">Error {page.status}</p>
	<h1
		class="mt-3 text-[clamp(32px,5vw,48px)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance"
	>
		{title}
	</h1>
	<p class="text-secondary mt-4 text-lg text-balance">{text}</p>
	<div class="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
		{#if page.data.user}
			<a class="btn btn-primary h-11 px-6 font-medium" href="/app">Go to your board</a>
			{#if missing}
				<a class="text-primary rounded-lg" href="/app/list">See all ideas</a>
			{/if}
		{:else}
			<a class="btn btn-primary h-11 px-6 font-medium" href="/">Go to the home page</a>
			{#if missing}
				<a class="text-primary rounded-lg" href="/login">Sign in</a>
			{/if}
		{/if}
	</div>
</div>
