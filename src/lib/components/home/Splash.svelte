<script module lang="ts">
	// Set once the browser has shown the splash, so it plays on every load or reload of the page
	// but not when coming back to it from another page of the site.
	let played = false;
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { stageColor } from '#lib/stage-colors.ts';
	import { stages } from './sample-ideas.ts';

	let show = $state(!played);
	onMount(() => {
		played = true;
	});

	const skip = () => (show = false);
</script>

<svelte:window onpointerdown={skip} onkeydown={skip} />

<!--
	The opening: the six stages fill along the bottom edge, then six columns lift off the page.
	CSS only, so it covers the first paint and always clears, even without JavaScript. It is hidden
	unless its animations run, so reduced motion goes straight to the page.
-->
{#if show}
	<div class="splash" data-splash aria-hidden="true">
		{#each stages as s, i (s.id)}
			<div class="column" style:--i={i}>
				<i style:background={stageColor[s.id]}></i>
			</div>
		{/each}
		<div class="mark"><Logo /></div>
	</div>
{/if}

<style>
	.splash {
		--lift: 1.15s;
		position: fixed;
		inset: 0;
		z-index: 100;
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		visibility: hidden;
	}
	/* The hero waits for the columns to lift. Skipping removes the splash, and the wait with it. */
	.splash ~ :global(*) {
		--intro: 1.3s;
	}
	.column {
		position: relative;
		/* A hair wider than its cell, so no seam shows between columns. */
		margin-right: -1px;
		background: var(--color-base-100);
	}
	.column i {
		position: absolute;
		inset: auto 0 0;
		height: 0.625rem;
		transform-origin: left;
	}
	.mark {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-size: clamp(2.25rem, 6vw, 4.5rem);
		font-weight: 600;
		letter-spacing: -0.035em;
	}
	@media (prefers-reduced-motion: no-preference) {
		.column {
			animation: lift 0.7s cubic-bezier(0.7, 0, 0.2, 1) calc(var(--lift) + var(--i) * 45ms)
				backwards;
		}
		.column i {
			animation: fill 0.22s linear calc(0.1s + var(--i) * 0.15s) backwards;
		}
		.mark {
			animation: mark 1.3s ease-out backwards;
		}
	}
	@keyframes lift {
		from {
			visibility: visible;
			transform: none;
		}
		to {
			visibility: visible;
			transform: translateY(-101%);
		}
	}
	@keyframes fill {
		from {
			transform: scaleX(0);
		}
	}
	@keyframes mark {
		0% {
			visibility: visible;
			opacity: 0;
			transform: translateY(10px);
		}
		30%,
		82% {
			opacity: 1;
			transform: none;
		}
		100% {
			visibility: visible;
			opacity: 0;
			transform: translateY(-24px);
		}
	}
</style>
