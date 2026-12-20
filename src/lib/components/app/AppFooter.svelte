<script lang="ts">
	import Credits from '#lib/components/Credits.svelte';
</script>

<footer class="border-base-300 text-secondary border-t text-xs">
	<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-5">
		<Credits />
		<span class="flex gap-5">
			<a class="hover:text-base-content rounded transition-colors" href="/app/guide">Guide</a>
			<a class="hover:text-base-content rounded transition-colors" href="/privacy">Privacy</a>
		</span>
	</div>
</footer>
