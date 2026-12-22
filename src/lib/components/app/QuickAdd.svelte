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
	<div
		class="group bg-base-200 focus-within:ring-primary flex h-14 items-center gap-3 rounded-full pr-2 pl-5 shadow-sm transition-shadow focus-within:ring-2"
	>
		<svg
			viewBox="0 0 24 24"
			class="text-primary size-5 shrink-0 transition-transform duration-300 group-focus-within:rotate-90"
			fill="none"
			stroke="currentColor"
			stroke-width="2.25"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<path d="M12 5v14M5 12h14" />
		</svg>
		<input
			bind:this={input}
			class="min-w-0 flex-1 bg-transparent text-base outline-none"
			name="title"
			type="text"
			placeholder="Add an idea…"
			aria-label="Add an idea"
			aria-invalid={error ? 'true' : undefined}
			readonly={busy}
			autocomplete="off"
			maxlength="200"
		/>
		<button class="btn btn-primary h-10 min-h-0 rounded-full px-5" type="submit">Add</button>
	</div>
	{#if error}
		<p role="alert" class="text-error mt-2 px-5 text-sm">{error}</p>
	{/if}
</form>
