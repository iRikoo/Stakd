<script lang="ts">
	import Credits from '#lib/components/Credits.svelte';
</script>

<footer class="border-base-content/10 text-secondary border-t py-8 text-sm">
	<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5">
		<span class="text-xs"><Credits /></span>
		<span class="flex gap-6">
			<a class="hover:text-base-content rounded transition-colors" href="/privacy">Privacy</a>
			<a class="hover:text-base-content rounded transition-colors" href="/login">Sign in</a>
		</span>
	</div>
</footer>
