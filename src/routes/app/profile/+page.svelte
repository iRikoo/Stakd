<script lang="ts">
	import { onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { shortDate } from '#lib/age.ts';
	import { authClient } from '#lib/auth-client.ts';
	import { authErrorMessage, type AuthError } from '#lib/auth-errors.ts';
	import Avatar from '#lib/components/app/Avatar.svelte';
	import PageHeader from '#lib/components/app/PageHeader.svelte';
	import PasswordRules from '#lib/components/auth/PasswordRules.svelte';
	import { passwordProblem } from '#lib/password.ts';

	let { data } = $props();

	type Result = { ok: boolean; text: string } | null;

	// Holds what's being typed. It starts again only when the saved name itself changes, so
	// other page updates (dismissing a reminder, say) don't undo the typing.
	const savedName = $derived(data.user.name);
	let name = $derived(savedName);
	let currentPassword = $state('');
	let newPassword = $state('');
	let nameResult = $state<Result>(null);
	let passwordResult = $state<Result>(null);
	let pending = $state<'name' | 'password' | null>(null);
	let ready = $state(false);

	onMount(() => (ready = true));

	// The server doesn't know the viewer's time zone, so the first render uses UTC.
	const joined = $derived(shortDate(data.joined, ready ? undefined : 'UTC'));

	const stats = $derived([
		{ id: 'ideas', label: 'Ideas', n: data.counts.ideas },
		{ id: 'projects', label: 'Projects', n: data.counts.projects },
		{ id: 'shipped', label: 'Shipped', n: data.counts.shipped }
	]);

	const failure = (text: string): Result => ({ ok: false, text });

	/** Runs one auth request and gives back its error message, or null when it worked. */
	async function send(request: () => Promise<{ error: AuthError }>): Promise<string | null> {
		try {
			const { error } = await request();
			return error ? authErrorMessage(error) : null;
		} catch {
			return authErrorMessage(null); // network failure
		}
	}

	async function saveName(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;
		const next = name.trim();
		nameResult = next ? null : failure('Enter a name.');
		if (!next) return;
		pending = 'name';
		const problem = await send(() => authClient.updateUser({ name: next }));
		if (!problem) await invalidateAll();
		nameResult = problem ? failure(problem) : { ok: true, text: 'Name saved.' };
		pending = null;
	}

	async function changePassword(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;
		const weak = passwordProblem(newPassword);
		passwordResult = weak ? failure(weak) : null;
		if (weak) return;
		pending = 'password';
		const problem = await send(() =>
			authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true })
		);
		if (!problem) currentPassword = newPassword = '';
		passwordResult = problem
			? failure(problem)
			: { ok: true, text: 'Password changed. Other devices are signed out.' };
		pending = null;
	}
</script>

<svelte:head>
	<title>Profile · StackNote</title>
</svelte:head>

{#snippet outcome(result: Result)}
	<div role="alert" class="empty:hidden">
		{#if result && !result.ok}<p class="text-error px-1 text-sm">{result.text}</p>{/if}
	</div>
	<!-- Always present, so screen readers notice when text appears in it. -->
	<div role="status">
		{#if result?.ok}<p class="text-secondary px-1 text-sm">{result.text}</p>{/if}
	</div>
{/snippet}

<PageHeader title="Profile" />

<div class="flex max-w-[640px] flex-col gap-10">
	<section aria-label="Your account" class="bg-base-200 rounded-[28px] p-5 sm:p-6">
		<div class="flex items-center gap-4">
			<Avatar name={data.user.name} class="size-16 text-2xl" />
			<div class="min-w-0">
				<p class="truncate text-xl font-semibold tracking-tight">{data.user.name}</p>
				<p class="text-secondary text-[15px] wrap-anywhere">{data.user.email}</p>
				<p class="text-secondary text-sm">Joined {joined}</p>
			</div>
		</div>
		<dl class="border-base-content/10 mt-5 grid grid-cols-3 gap-3 border-t pt-4">
			{#each stats as s (s.id)}
				<div class="flex flex-col-reverse">
					<dt class="text-secondary text-sm">{s.label}</dt>
					<dd class="text-2xl font-semibold tabular-nums" data-testid="profile-{s.id}">{s.n}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<form
		class="flex flex-col gap-3"
		method="post"
		aria-labelledby="name-heading"
		onsubmit={saveName}
	>
		<h2 id="name-heading" class="text-xl font-semibold tracking-tight">Your name</h2>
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
		{@render outcome(nameResult)}
		<button
			class="btn btn-primary self-start px-5"
			type="submit"
			disabled={!ready}
			aria-disabled={!!pending}
		>
			Save name
		</button>
	</form>

	{#if data.hasPassword}
		<form
			class="flex flex-col gap-3"
			method="post"
			aria-labelledby="password-heading"
			onsubmit={changePassword}
		>
			<div>
				<h2 id="password-heading" class="text-xl font-semibold tracking-tight">Change password</h2>
				<p class="text-secondary text-[15px]">This signs you out on your other devices.</p>
			</div>
			<!-- Tells password managers which account the new password is for. -->
			<input
				class="hidden"
				type="email"
				name="username"
				autocomplete="username"
				value={data.user.email}
				readonly
			/>
			<div class="flex flex-col gap-2">
				<label class="px-1 text-sm font-medium" for="current-password">Current password</label>
				<input
					id="current-password"
					class="input bg-base-100 h-12 w-full px-5 text-[17px]"
					type="password"
					name="current-password"
					autocomplete="current-password"
					required
					bind:value={currentPassword}
				/>
			</div>
			<div class="flex flex-col gap-2">
				<label class="px-1 text-sm font-medium" for="new-password">New password</label>
				<input
					id="new-password"
					class="input bg-base-100 h-12 w-full px-5 text-[17px]"
					type="password"
					name="new-password"
					autocomplete="new-password"
					required
					aria-describedby="password-rules"
					bind:value={newPassword}
				/>
				<PasswordRules id="password-rules" password={newPassword} />
			</div>
			{@render outcome(passwordResult)}
			<button
				class="btn btn-primary self-start px-5"
				type="submit"
				disabled={!ready}
				aria-disabled={!!pending}
			>
				Change password
			</button>
		</form>
	{:else}
		<section aria-labelledby="password-heading">
			<h2 id="password-heading" class="text-xl font-semibold tracking-tight">Password</h2>
			<p class="text-secondary text-[15px]">
				You sign in with Google, so there's no StackNote password to change.
			</p>
		</section>
	{/if}
</div>
