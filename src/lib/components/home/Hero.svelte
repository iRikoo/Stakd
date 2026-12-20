<section class="home-hero relative mx-auto max-w-270 px-5.5 pt-12 pb-14 text-center sm:pt-18">
	<div class="glow" aria-hidden="true"></div>
	<h1
		class="headline mx-auto max-w-[12ch] text-[clamp(44px,9vw,104px)] leading-[1.02] font-bold tracking-[-0.04em]"
	>
		Every idea, from first thought to shipped.
	</h1>
	<p
		class="rise text-secondary mx-auto mt-6 max-w-[30em] text-[clamp(19px,2.4vw,24px)] leading-[1.3] tracking-tight"
		style="animation-delay:.12s"
	>
		A private workspace that moves each project idea through clear stages, so nothing good gets
		lost along the way.
	</p>
	<div
		class="rise mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
		style="animation-delay:.22s"
	>
		<a class="btn btn-primary btn-lg px-7 text-[17px]" href="/demo/better-auth/login">Get started</a>
		<a class="btn btn-ghost btn-lg text-primary px-7 text-[17px]" href="#how-it-works"
			>See how it works</a
		>
	</div>
	<p class="rise text-secondary mt-4 text-sm" style="animation-delay:.3s">
		Sign in with Google, or with email and a password once your address is verified.
	</p>
</section>

<style>
	.headline {
		background: linear-gradient(180deg, var(--color-base-content) 30%, var(--color-secondary) 100%);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		padding-bottom: 0.08em;
		animation: rise 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
	}
	.glow {
		position: absolute;
		left: 50%;
		top: -80px;
		width: 900px;
		max-width: 150%;
		height: 600px;
		transform: translateX(-50%);
		background: radial-gradient(
			closest-side,
			color-mix(in oklab, var(--color-primary) 18%, transparent),
			transparent
		);
		pointer-events: none;
		z-index: -1;
	}
	@media (prefers-color-scheme: dark) {
		.glow {
			background: radial-gradient(
				closest-side,
				color-mix(in oklab, var(--color-primary) 28%, transparent),
				transparent
			);
		}
	}
	.home-hero {
		isolation: isolate;
	}
	.rise {
		animation: rise 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.headline,
		.rise {
			animation: none;
		}
	}
</style>
