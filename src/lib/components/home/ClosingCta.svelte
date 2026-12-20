<script lang="ts">
	import { inview } from '#lib/inview.ts';
</script>

<section class="cta mx-auto max-w-[1120px] px-6 pt-8 pb-32 text-center" {@attach inview}>
	<h2 class="text-[clamp(32px,5vw,56px)] leading-[1.07] font-semibold tracking-[-0.03em]">
		Your next idea is waiting
	</h2>
	<div class="mt-8 flex justify-center">
		<a class="btn btn-primary h-12 px-6 text-[17px] font-medium" href="/login">Sign in to start</a>
	</div>
</section>

<style>
	.cta:global([data-pending]) {
		opacity: 0;
		transform: translateY(16px);
	}
	.cta:global([data-inview]) {
		animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.cta:global([data-inview]) {
			animation: none;
		}
	}
</style>
