<script lang="ts">
	import { passwordRules } from '#lib/password.ts';

	let { id, password }: { id: string; password: string } = $props();
</script>

<ul {id} class="text-secondary flex flex-col gap-1 px-1 text-[0.8125rem]">
	{#each passwordRules(password) as rule (rule.id)}
		<li class={['flex items-center gap-2', rule.met && 'text-base-content']}>
			<svg
				class={['size-3.5 shrink-0', rule.met ? 'text-primary' : 'opacity-50']}
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				{#if rule.met}<path d="M3 8.5 6.5 12 13 4.5" />{:else}<circle cx="8" cy="8" r="5" />{/if}
			</svg>
			<span>
				{rule.label}{#if rule.met}<span class="sr-only">: Done</span>{/if}
			</span>
		</li>
	{/each}
</ul>
