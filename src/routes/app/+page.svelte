<script lang="ts">
	import { goto } from '$app/navigation';
	import { authClient } from '#lib/auth-client.ts';

	let { data } = $props();
	let busy = $state(false);

	async function signOut() {
		busy = true;
		try {
			await authClient.signOut();
			await goto('/', { invalidateAll: true });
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
		<button class="btn btn-primary rounded-full px-8" onclick={signOut} disabled={busy}>
			Sign out
		</button>
	</div>
</main>
