<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { authClient } from '#lib/auth-client.ts';

	let { data } = $props();
	let busy = $state(false);
	let ready = $state(false);
	let signOutError = $state(false);

	onMount(() => (ready = true));

	async function signOut() {
		busy = true;
		signOutError = false;
		try {
			const { error } = await authClient.signOut();
			if (error) {
				signOutError = true;
				return;
			}
			await goto('/', { invalidateAll: true });
		} catch {
			signOutError = true;
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>Your ideas · Notes Tracker</title>
</svelte:head>

<main class="bg-base-100 text-base-content flex min-h-screen items-center justify-center px-6">
	<div class="flex max-w-md flex-col items-center gap-6 text-center">
		<h1 class="text-5xl font-semibold tracking-tight">Your ideas</h1>
		<p class="text-base-content/70">Signed in as {data.user.name} ({data.user.email})</p>
		<p class="text-base-content/70">Your board is coming soon.</p>
		<button class="btn btn-primary rounded-full px-8" onclick={signOut} disabled={!ready || busy}>
			Sign out
		</button>
		{#if signOutError}
			<p role="alert" class="text-error text-sm">Couldn't sign out. Try again.</p>
		{/if}
	</div>
</main>
