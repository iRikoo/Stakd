<script lang="ts">
	import { page } from '$app/state';

	const words = 'Every idea, from first thought to shipped'.split(' ');
</script>

<section class="mx-auto max-w-[70rem] px-6 pt-14 pb-12 text-center sm:pt-20">
	<div>
		<h1
			class="mx-auto max-w-[20ch] text-[clamp(2.75rem,6.4vw,5rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance"
		>
			{#each words as word, i (i)}<span class="word" style="--i:{i}">{word}</span>{i <
				words.length - 1
					? ' '
					: ''}{/each}
		</h1>
		<p
			class="rise text-secondary mx-auto mt-5 max-w-[42rem] text-balance text-[clamp(1.1875rem,2.2vw,1.5rem)] leading-[1.35] tracking-[-0.01em]"
		>
			A private workspace that moves each project idea through clear stages, so nothing good gets
			lost along the way.
		</p>
		<div class="rise mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
			{#if page.data.user}
				<a class="btn btn-primary h-12 px-6 text-[1.0625rem] font-medium" href="/app">
					Open your board
				</a>
			{:else}
				<a class="btn btn-primary h-12 px-6 text-[1.0625rem] font-medium" href="/signup">
					Get started
				</a>
			{/if}
			<a
				class="text-primary group inline-flex items-center gap-1 rounded-lg text-[1.0625rem] hover:underline"
				href="#how-it-works"
			>
				See how it works<svg
					class="size-4 transition-transform group-hover:translate-x-0.5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="m9 6 6 6-6 6" />
				</svg>
			</a>
		</div>
		{#if !page.data.user}
			<p class="rise text-secondary mt-4 text-sm">
				{page.data.googleEnabled
					? 'Sign in with Google, or with email and a password.'
					: 'Sign in with email and a password.'}
			</p>
		{/if}
	</div>
</section>

<style>
	/* Headline words rise one after another, then the rest follows. */
	.word {
		display: inline-block;
		animation: word 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: calc(var(--intro, 0s) + var(--i) * 70ms);
	}
	.rise {
		animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
	}
	p.rise {
		animation-delay: calc(var(--intro, 0s) + 0.45s);
	}
	div.rise {
		animation-delay: calc(var(--intro, 0s) + 0.55s);
	}
	p.rise ~ p.rise {
		animation-delay: calc(var(--intro, 0s) + 0.65s);
	}
	@keyframes word {
		from {
			opacity: 0;
			transform: translateY(0.4em);
			filter: blur(6px);
		}
		to {
			opacity: 1;
			transform: none;
			filter: none;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rise,
		.word {
			animation: none;
		}
	}
</style>
