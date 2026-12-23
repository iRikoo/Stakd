<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import { authErrorMessage, type AuthError } from '#lib/auth-errors.ts';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import AuthSubmit from '#lib/components/auth/AuthSubmit.svelte';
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
	<title>Reset password · Stakd</title>
	<meta name="referrer" content="no-referrer" />
</svelte:head>

{#if token}
	<AuthCard title="New password" subtitle="This signs you out everywhere else.">
		<form class="flex flex-col gap-5" method="post" onsubmit={submit}>
			<div class="flex flex-col gap-2">
				<label class="px-1 text-sm font-medium" for="password">New password</label>
				<input
					id="password"
					class="input bg-base-100 h-12 w-full px-5 text-[1.0625rem]"
					type="password"
					name="password"
					autocomplete="new-password"
					required
					aria-describedby="password-rules"
					bind:value={password}
				/>
				<PasswordRules id="password-rules" {password} />
			</div>

			<AuthSubmit label="Change password" error={errorMessage} {pending} disabled={!ready} />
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
		<a class="btn btn-primary btn-lg w-full text-[1.0625rem]" href="/forgot-password">
			Send a new link
		</a>

		{#snippet footer()}
			<a class="text-primary rounded hover:underline" href="/login">Back to sign in</a>
		{/snippet}
	</AuthCard>
{/if}
