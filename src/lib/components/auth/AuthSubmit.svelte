<script lang="ts">
	let {
		label,
		error,
		pending,
		disabled
	}: { label: string; error: string | null; pending: boolean; disabled: boolean } = $props();
</script>

<!-- The end of every sign-in form: what went wrong, then the button. -->
<div role="alert" class="empty:hidden">
	{#if error}
		<p
			class="bg-error/10 border-error/30 rounded-2xl border px-4 py-3 text-[0.9375rem] leading-snug"
		>
			{error}
		</p>
	{/if}
</div>

<button
	class="btn btn-primary btn-lg mt-1 w-full text-[1.0625rem]"
	type="submit"
	disabled={disabled || pending}
>
	{#if pending}<span class="loading loading-spinner loading-sm" aria-hidden="true"></span>{/if}
	{label}
</button>
