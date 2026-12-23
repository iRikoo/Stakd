<script lang="ts">
	import type { Snippet } from 'svelte';
	import Logo from '#lib/components/Logo.svelte';

	let {
		title,
		subtitle,
		children,
		footer
	}: { title: string; subtitle: string; children: Snippet; footer: Snippet } = $props();
</script>

<div
	class="auth-page bg-base-100 text-base-content relative flex min-h-screen flex-col items-center overflow-x-clip px-5 pt-10 pb-16 text-[1.0625rem] leading-[1.47] sm:justify-center sm:pt-16"
>
	<div class="glow" aria-hidden="true"></div>
	<a class="mb-8 rounded-lg text-sm font-semibold tracking-tight sm:mb-10" href="/"><Logo /></a>
	<main class="w-full max-w-[26.25rem]">
		<div class="bg-base-200 rounded-[1.75rem] px-6 py-9 sm:px-10 sm:py-11">
			<header class="mb-8 text-center">
				<h1 class="text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] sm:text-[2.25rem]">
					{title}
				</h1>
				<p class="text-secondary mt-2.5 text-[1.0625rem] leading-[1.35] text-balance">{subtitle}</p>
			</header>
			{@render children()}
		</div>
		<p class="text-secondary mt-7 text-center text-[0.9375rem]">{@render footer()}</p>
	</main>
</div>

<style>
	.auth-page {
		isolation: isolate;
	}
	.glow {
		position: absolute;
		left: 50%;
		top: -13.75rem;
		width: 56.25rem;
		max-width: 160%;
		height: 35rem;
		transform: translateX(-50%);
		background: radial-gradient(
			closest-side,
			light-dark(
				color-mix(in oklab, var(--color-primary) 10%, transparent),
				color-mix(in oklab, var(--color-primary) 22%, transparent)
			),
			transparent
		);
		pointer-events: none;
		z-index: -1;
	}
</style>
