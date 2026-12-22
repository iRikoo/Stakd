<script lang="ts">
	import { onMount } from 'svelte';
	import EmptyState from '#lib/components/app/EmptyState.svelte';
	import PageHeader from '#lib/components/app/PageHeader.svelte';
	import { shortDate } from '#lib/age.ts';
	import { byYear, tookLabel } from '#lib/shipped.ts';

	let { data } = $props();

	const names = $derived(new Map(data.projects.map((p) => [p.id, p.name])));
	// UTC until mounted, so the server and browser agree; then the viewer's own time zone.
	let timeZone = $state<string | undefined>('UTC');
	onMount(() => {
		timeZone = undefined;
	});
	const years = $derived(byYear(data.ideas, timeZone));
	const count = $derived(data.ideas.length);
</script>

<svelte:head>
	<title>Shipped · StackNote</title>
</svelte:head>

<PageHeader
	title="Shipped"
	subtitle={count === 0
		? 'Everything you finish ends up here.'
		: `${count} ${count === 1 ? 'idea' : 'ideas'} out in the world.`}
	class="mb-8"
/>

{#if count === 0}
	<EmptyState
		message={data.q ? `No shipped ideas match "${data.q}".` : 'Nothing shipped yet.'}
		hint={data.q ? undefined : 'Move an idea to Shipped on the board and it lands here.'}
		stage="shipped"
	/>
{:else}
	<div class="flex flex-col gap-10">
		{#each years as { year, items } (year)}
			<section aria-labelledby="year-{year}">
				<h2 id="year-{year}" class="mb-3 text-xl font-semibold tracking-tight tabular-nums">
					{year}
				</h2>
				<ul class="grid gap-3 sm:grid-cols-2">
					{#each items as idea, i (idea.id)}
						<li
							style:--i={Math.min(i, 12)}
							class="rise bg-base-200 flex min-w-0 flex-col rounded-2xl px-5 py-4"
						>
							<a class="font-medium wrap-anywhere" href="/app/ideas/{idea.id}">{idea.title}</a>
							<p class="text-secondary mt-0.5 text-sm wrap-anywhere">
								{idea.projectId ? (names.get(idea.projectId) ?? 'Inbox') : 'Inbox'}
							</p>
							{#if idea.body}
								<p class="mt-3 line-clamp-2 text-sm wrap-anywhere">{idea.body}</p>
							{/if}
							<div class="mt-auto flex items-baseline justify-between gap-4 pt-4 text-sm">
								{#if idea.shippedAt}
									<p class="text-secondary shrink-0 tabular-nums">
										<time datetime={idea.shippedAt.toISOString()}>
											{shortDate(idea.shippedAt, timeZone)}
										</time>
										· {tookLabel(idea.createdAt, idea.shippedAt)}
									</p>
								{/if}
								{#if idea.link}
									<a
										class="text-primary min-w-0 truncate"
										href={idea.link}
										target="_blank"
										rel="external noopener noreferrer"
										aria-label="Visit {idea.title} (opens in a new tab)"
									>
										{new URL(idea.link).hostname.replace(/^www\./, '')}
									</a>
								{:else}
									<a
										class="text-secondary hover:text-primary transition-colors"
										href="/app/ideas/{idea.id}#link"
										aria-label="Add a link to {idea.title}"
									>
										Add a link
									</a>
								{/if}
							</div>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
{/if}
