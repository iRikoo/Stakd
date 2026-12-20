<script lang="ts">
	const words = 'Every idea, from first thought to shipped'.split(' ');
</script>

<section class="mx-auto max-w-[1120px] px-6 pt-16 pb-12 text-center sm:pt-24">
	<div>
		<h1
			class="mx-auto max-w-[13ch] text-[clamp(44px,8vw,96px)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance"
		>
			{#each words as word, i (i)}<span class="word" style="--i:{i}">{word}</span
				>{i < words.length - 1 ? ' ' : ''}{/each}
		</h1>
		<p
			class="rise text-secondary mx-auto mt-6 max-w-[34rem] text-[clamp(19px,2.2vw,24px)] leading-[1.35] tracking-[-0.01em]"
		>
			A private workspace that moves each project idea through clear stages, so nothing good gets
			lost along the way.
		</p>
		<div class="rise mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
			<a class="btn btn-primary h-12 px-6 text-[17px] font-medium" href="/signup">Get started</a>
			<a
				class="text-primary group inline-flex items-center gap-1 rounded-lg text-[17px] hover:underline"
				href="#how-it-works"
				>See how it works<svg
					class="size-4 transition-transform group-hover:translate-x-0.5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg
				></a
			>
		</div>
		<p class="rise text-secondary mt-4 text-sm">Sign in with Google, or with email and a password.</p>
	</div>
</section>

<style>
	/* Headline words rise one after another, then the rest follows. */
	.word {
		display: inline-block;
		animation: word 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: calc(var(--i) * 70ms);
	}
	.rise {
		animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
	}
	p.rise {
		animation-delay: 0.45s;
	}
	div.rise {
		animation-delay: 0.55s;
	}
	p.rise ~ p.rise {
		animation-delay: 0.65s;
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
