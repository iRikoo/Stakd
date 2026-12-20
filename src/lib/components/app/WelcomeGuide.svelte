<script lang="ts">
	import { GUIDE_COOKIE } from '#lib/guide.ts';
	import GuideTour from './GuideTour.svelte';

	let hidden = $state(false);

	// With JavaScript the cookie is set here and the card just goes away; without it the form
	// posts to the guide page, which sets the cookie and sends the user back to the board.
	function dismiss(e: SubmitEvent) {
		e.preventDefault();
		hidden = true;
		document.cookie = `${GUIDE_COOKIE}=seen; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
	}
</script>

{#if !hidden}
	<aside
		class="welcome bg-base-200 mb-6 rounded-[28px] p-5 sm:p-6"
		aria-labelledby="welcome-title"
		data-testid="welcome-guide"
	>
		<h2 id="welcome-title" class="text-xl font-semibold tracking-tight">Welcome to StackNote</h2>
		<p class="text-secondary mt-1 mb-5 text-sm">
			A board for your ideas, from first thought to shipped. Here's how it works.
		</p>

		<GuideTour />

		<form
			method="POST"
			action="/app/guide?/dismiss"
			class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2"
			onsubmit={dismiss}
		>
			<button class="btn btn-primary btn-sm rounded-full px-5" type="submit">Got it</button>
			<a class="text-primary text-sm font-medium" href="/app/guide">Read the full guide</a>
			<span class="text-secondary text-xs sm:ml-auto">
				You can reopen the guide any time from the ? in the top bar.
			</span>
		</form>
	</aside>
{/if}

<style>
	@media (prefers-reduced-motion: no-preference) {
		.welcome {
			animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px) scale(0.985);
		}
	}
</style>
