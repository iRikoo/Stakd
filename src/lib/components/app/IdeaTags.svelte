<script lang="ts">
	// An idea's tags as quiet links to the List, filtered by that tag.
	let { tags }: { tags: string[] } = $props();
</script>

{#if tags.length > 0}
	<ul class="flex flex-wrap gap-x-2 gap-y-0.5 text-xs" aria-label="Tags">
		{#each tags as tag (tag)}
			<li class="min-w-0">
				<a
					class="text-secondary hover:text-primary wrap-anywhere transition-colors"
					href="/app/list?tag={encodeURIComponent(tag)}"
					draggable="false"
				>
					#{tag}
				</a>
			</li>
		{/each}
	</ul>
{/if}
