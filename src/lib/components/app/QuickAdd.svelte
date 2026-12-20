<script lang="ts">
	import { enhance } from '$app/forms';

	let {
		action,
		projectId = null,
		error
	}: { action: string; projectId?: string | null; error?: string } = $props();

	let input: HTMLInputElement | undefined = $state();
	let busy = $state(false);
</script>

<form
	method="POST"
	{action}
	{@attach (node) =>
		enhance(node, () => {
			busy = true;
			return async ({ result, update }) => {
				await update({ reset: result.type === 'success' });
				busy = false;
				input?.focus();
			};
		}).destroy}
>
	{#if projectId}<input type="hidden" name="projectId" value={projectId} />{/if}
	<input
		bind:this={input}
		class="input bg-base-200 h-12 w-full rounded-full border-0 px-5"
		name="title"
		type="text"
		placeholder="Add an idea…"
		aria-label="Add an idea"
		aria-invalid={error ? 'true' : undefined}
		readonly={busy}
		autocomplete="off"
		maxlength="200"
	/>
	{#if error}
		<p role="alert" class="text-error mt-2 px-5 text-sm">{error}</p>
	{/if}
</form>
