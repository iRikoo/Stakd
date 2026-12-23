<script lang="ts">
	import { onMount } from 'svelte';
	import { authClient } from '#lib/auth-client.ts';
	import { authErrorMessage, type AuthError } from '#lib/auth-errors.ts';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';

	let { data } = $props();

	let email = $state('');
	let pending = $state(false);
	let ready = $state(false);
	let sent = $state(false);
	let errorMessage = $state<string | null>(null);

	onMount(() => (ready = true));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		pending = true;
		errorMessage = null;
		let error: AuthError = null;
		try {
			({ error } = await authClient.requestPasswordReset({ email, redirectTo: '/reset-password' }));
		} catch {
			error = {}; // network failure: falls back to the generic message
		}
		pending = false;
		if (error) errorMessage = authErrorMessage(error);
		else sent = true;
	}
</script>

<svelte:head>
	<title>Forgot password · StackNote</title>
</svelte:head>

<AuthCard title="Forgot password?" subtitle="We'll email you a link to choose a new one.">
	<div role="status" class="empty:hidden">
		{#if sent}
			<p class="text-center">
				{#if data.emailSavedOnly}
					Email isn't set up yet, so nothing was sent. If that email has an account, the link is in
					the project's .mail folder on this computer.
				{:else}
					If that email has an account, a reset link is on its way. It works for one hour. Check
					your spam folder too.
				{/if}
			</p>
		{/if}
	</div>

	{#if !sent}
		<form class="flex flex-col gap-5" method="post" onsubmit={submit}>
			<div class="flex flex-col gap-2">
				<label class="px-1 text-sm font-medium" for="email">Email</label>
				<input
					id="email"
					class="input bg-base-100 h-12 w-full px-5 text-[17px]"
					type="email"
					name="email"
					autocomplete="email"
					required
					bind:value={email}
				/>
			</div>

			<div role="alert" class="empty:hidden">
				{#if errorMessage}
					<p
						class="bg-error/10 border-error/30 rounded-2xl border px-4 py-3 text-[15px] leading-snug"
					>
						{errorMessage}
					</p>
				{/if}
			</div>

			<button
				class="btn btn-primary btn-lg mt-1 w-full text-[17px]"
				type="submit"
				disabled={!ready || pending}
			>
				{#if pending}<span class="loading loading-spinner loading-sm" aria-hidden="true"
					></span>{/if}
				Send reset link
			</button>
		</form>
	{/if}

	{#snippet footer()}
		Remembered it? <a class="text-primary rounded hover:underline" href="/login">Sign in</a>
	{/snippet}
</AuthCard>
