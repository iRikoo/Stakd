<section class="mx-auto max-w-[1120px] px-6 pt-16 pb-12 sm:pt-24">
	<div class="rise max-w-[720px]">
		<h1
			class="text-[clamp(40px,6.4vw,72px)] leading-[1.04] font-medium tracking-[-0.03em] text-balance"
		>
			Every idea, from first thought to shipped
		</h1>
		<p class="text-secondary mt-6 max-w-[36rem] text-[clamp(18px,2vw,20px)] leading-[1.5]">
			A private workspace that moves each project idea through clear stages, so nothing good gets
			lost along the way.
		</p>
		<div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
			<a class="btn btn-primary h-12 px-6 text-base font-medium" href="/signup">Get started</a>
			<a
				class="text-base-content hover:text-primary rounded-lg text-base font-medium transition-colors"
				href="#how-it-works">See how it works</a
			>
		</div>
		<p class="text-secondary mt-4 text-sm">Sign in with Google, or with email and a password.</p>
	</div>
</section>

<style>
	.rise {
		animation: rise 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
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
		.rise {
			animation: none;
		}
	}
</style>
