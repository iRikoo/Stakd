<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import { authErrorMessage, googleErrorMessage, type AuthError } from '#lib/auth-errors.ts';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import GoogleButton from '#lib/components/auth/GoogleButton.svelte';
	import { goAfterAuth } from '#lib/components/auth/go-after-auth.ts';

	let { data } = $props();

	const redirectTo = $derived(page.url.searchParams.get('redirectTo'));
	const signupHref = $derived(
		redirectTo ? `/signup?redirectTo=${encodeURIComponent(redirectTo)}` : '/signup'
	);

	let email = $state('');
	let password = $state('');
	let pending = $state(false);
	let ready = $state(false);
	let formError = $state<string | null>(null);
	// Arriving from the reset page, until they try to sign in.
	const justReset = $derived(page.url.searchParams.has('reset') && !formError);
	const errorMessage = $derived(
		formError ?? googleErrorMessage(page.url.searchParams.getAll('error'))
	);

	onMount(() => (ready = true));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		pending = true;
		formError = null;
		let error: AuthError = null;
		try {
			({ error } = await authClient.signIn.email({ email, password }));
		} catch {
			error = {}; // network failure: falls back to the generic message
		}
		if (error) {
			formError = authErrorMessage(error);
			pending = false;
			return;
		}
		// Outside the try: a failing destination is not an auth error.
		await goAfterAuth(redirectTo).finally(() => (pending = false));
	}
</script>

<svelte:head>
	<title>Sign in · StackNote</title>
</svelte:head>

<AuthCard title="Sign in" subtitle="Welcome back. Your ideas are waiting.">
	{#if data.googleEnabled}
		<GoogleButton {redirectTo} disabled={!ready} onerror={(m) => (formError = m)} />
		<div class="divider text-secondary my-6 text-sm">or</div>
	{/if}

	<div role="status" class="empty:hidden">
		{#if justReset}
			<p class="bg-base-100 mb-5 rounded-2xl px-4 py-3 text-[15px] leading-snug">
				Password changed. Sign in with your new password.
			</p>
		{/if}
	</div>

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
		<div class="flex flex-col gap-2">
			<div class="flex items-baseline justify-between px-1">
				<label class="text-sm font-medium" for="password">Password</label>
				{#if data.emailEnabled}
					<a class="text-primary rounded text-[13px] hover:underline" href="/forgot-password">
						Forgot password?
					</a>
				{/if}
			</div>
			<input
				id="password"
				class="input bg-base-100 h-12 w-full px-5 text-[17px]"
				type="password"
				name="password"
				autocomplete="current-password"
				required
				bind:value={password}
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
			{#if pending}<span class="loading loading-spinner loading-sm" aria-hidden="true"></span>{/if}
			Sign in
		</button>
	</form>

	{#snippet footer()}
		New here? <a class="text-primary rounded hover:underline" href={signupHref}>
			Create an account
		</a>
	{/snippet}
</AuthCard>
