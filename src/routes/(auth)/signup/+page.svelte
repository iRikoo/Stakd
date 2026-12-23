<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import { authErrorMessage, type AuthError } from '#lib/auth-errors.ts';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import GoogleButton from '#lib/components/auth/GoogleButton.svelte';
	import PasswordRules from '#lib/components/auth/PasswordRules.svelte';
	import { passwordProblem } from '#lib/password.ts';
	import { goAfterAuth } from '#lib/components/auth/go-after-auth.ts';

	let { data } = $props();

	const redirectTo = $derived(page.url.searchParams.get('redirectTo'));
	const loginHref = $derived(
		redirectTo ? `/login?redirectTo=${encodeURIComponent(redirectTo)}` : '/login'
	);

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let pending = $state(false);
	let ready = $state(false);
	let errorMessage = $state<string | null>(null);

	onMount(() => (ready = true));

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = passwordProblem(password);
		if (errorMessage) return;
		pending = true;
		let error: AuthError = null;
		try {
			({ error } = await authClient.signUp.email({ name, email, password }));
		} catch {
			error = {}; // network failure: falls back to the generic message
		}
		if (error) {
			errorMessage = authErrorMessage(error);
			pending = false;
			return;
		}
		// Outside the try: a failing destination is not an auth error.
		await goAfterAuth(redirectTo).finally(() => (pending = false));
	}
</script>

<svelte:head>
	<title>Create account · StackNote</title>
</svelte:head>

<AuthCard title="Create your account" subtitle="A private place for every project idea.">
	{#if data.googleEnabled}
		<GoogleButton {redirectTo} disabled={!ready} onerror={(m) => (errorMessage = m)} />
		<div class="divider text-secondary my-6 text-sm">or</div>
	{/if}

	<form class="flex flex-col gap-5" method="post" onsubmit={submit}>
		<div class="flex flex-col gap-2">
			<label class="px-1 text-sm font-medium" for="name">Name</label>
			<input
				id="name"
				class="input bg-base-100 h-12 w-full px-5 text-[17px]"
				type="text"
				name="name"
				autocomplete="name"
				maxlength="255"
				required
				bind:value={name}
			/>
		</div>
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
			<label class="px-1 text-sm font-medium" for="password">Password</label>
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
			{#if pending}<span class="loading loading-spinner loading-sm" aria-hidden="true"></span>{/if}
			Create account
		</button>
	</form>

	{#snippet footer()}
		Already have an account? <a class="text-primary rounded hover:underline" href={loginHref}>
			Sign in
		</a>
	{/snippet}
</AuthCard>
