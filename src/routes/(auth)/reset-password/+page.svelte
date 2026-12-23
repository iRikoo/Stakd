<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import { authErrorMessage, type AuthError } from '#lib/auth-errors.ts';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import PasswordRules from '#lib/components/auth/PasswordRules.svelte';
	import { passwordProblem } from '#lib/password.ts';

	// Better Auth sends the emailed link here with `?token=`, or `?error=` if it's no longer valid.
	const token = $derived(page.url.searchParams.get('token'));

	let password = $state('');
	let pending = $state(false);
	let ready = $state(false);
	let errorMessage = $state<string | null>(null);

	onMount(() => (ready = true));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = passwordProblem(password);
		if (errorMessage || !token) return;
		pending = true;
		let error: AuthError = null;
		try {
			({ error } = await authClient.resetPassword({ newPassword: password, token }));
		} catch {
			error = {}; // network failure: falls back to the generic message
		}
		if (error) {
			errorMessage = authErrorMessage(error);
			pending = false;
			return;
		}
		// Replaces this page, so Back doesn't return to a used link.
		await goto('/login?reset=1', { replaceState: true, invalidateAll: true });
	}
</script>

<svelte:head>
	<title>Reset password · StackNote</title>
	<meta name="referrer" content="no-referrer" />
</svelte:head>

{#if token}
	<AuthCard title="New password" subtitle="This signs you out everywhere else.">
		<form class="flex flex-col gap-5" method="post" onsubmit={submit}>
			<div class="flex flex-col gap-2">
				<label class="px-1 text-sm font-medium" for="password">New password</label>
				<input
					id="password"
					class="input bg-base-100 h-12 w-full px-5 text-[17px]"
					type="password"
					name="password"
					autocomplete="new-password"
					required
					aria-describedby="password-rules"
					bind:value={password}
				/>
				<PasswordRules id="password-rules" {password} />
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
				Change password
			</button>
		</form>

		{#snippet footer()}
			<a class="text-primary rounded hover:underline" href="/login">Back to sign in</a>
		{/snippet}
	</AuthCard>
{:else}
	<AuthCard
		title="This link doesn't work"
		subtitle="It may have expired or been used already. Links work once, for one hour."
	>
		<a class="btn btn-primary btn-lg w-full text-[17px]" href="/forgot-password">Send a new link</a>

		{#snippet footer()}
			<a class="text-primary rounded hover:underline" href="/login">Back to sign in</a>
		{/snippet}
	</AuthCard>
{/if}
