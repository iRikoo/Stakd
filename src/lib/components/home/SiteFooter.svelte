<script lang="ts">
	import Credits from '#lib/components/Credits.svelte';
</script>

<footer class="border-base-content/10 text-secondary border-t py-8 text-sm">
	<div class="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-x-6 gap-y-3 px-6">
		<div class="flex flex-col gap-1">
			<span>StackNote. A private space for your project ideas</span>
			<span class="text-xs"><Credits /></span>
		</div>
		<span class="flex gap-6">
			<a class="hover:text-base-content rounded transition-colors" href="/privacy">Privacy</a>
			<a class="hover:text-base-content rounded transition-colors" href="/login">Sign in</a>
		</span>
	</div>
</footer>
