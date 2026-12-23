<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { on } from 'svelte/events';
	import { goto, invalidateAll } from '$app/navigation';
	import { shortDate } from '#lib/age.ts';
	import { authClient } from '#lib/auth-client.ts';
	import { authErrorMessage, type AuthError } from '#lib/auth-errors.ts';
	import Avatar from '#lib/components/app/Avatar.svelte';
	import PasswordRules from '#lib/components/auth/PasswordRules.svelte';
	import { passwordProblem } from '#lib/password.ts';
	import { plural } from '#lib/plural.ts';
	import { stageColor } from '#lib/stage-colors.ts';
	import { STAGES, STAGE_LABELS } from '#lib/stages.ts';

	let { data } = $props();

	type Row = 'name' | 'password' | 'delete';

	// One row is open for editing at a time.
	let editing = $state<Row | null>(null);
	let saved = $state<Row | null>(null);
	let problem = $state<string | null>(null);
	let pending = $state(false);
	let ready = $state(false);

	let name = $state('');
	let currentPassword = $state('');
	let newPassword = $state('');

	let nameInput: HTMLInputElement | undefined = $state();
	let passwordInput: HTMLInputElement | undefined = $state();
	let deleteInput: HTMLInputElement | undefined = $state();
	let nameButton: HTMLButtonElement | undefined = $state();
	let passwordButton: HTMLButtonElement | undefined = $state();
	let deleteButton: HTMLButtonElement | undefined = $state();

	onMount(() => (ready = true));

	// The server doesn't know the viewer's time zone, so the first render uses UTC.
	const joined = $derived(shortDate(data.joined, ready ? undefined : 'UTC'));

	/** What goes with the account, for the sentence that warns about deleting it. */
	const contents = $derived(
		data.ideaCount || data.projectCount
			? `, ${plural(data.ideaCount, 'idea')} and ${plural(data.projectCount, 'project')}`
			: ''
	);

	async function open(row: Row) {
		if (pending) return;
		name = data.user.name;
		currentPassword = newPassword = '';
		problem = saved = null;
		editing = row;
		await tick();
		if (row === 'name') nameInput?.select();
		else (row === 'password' ? passwordInput : deleteInput)?.focus();
	}

	async function close(row: Row) {
		editing = problem = null;
		currentPassword = newPassword = '';
		await tick();
		({ name: nameButton, password: passwordButton, delete: deleteButton })[row]?.focus();
	}

	async function save(row: Row, request: () => Promise<{ error: AuthError }>) {
		pending = true;
		problem = null;
		try {
			const { error } = await request();
			if (error) problem = authErrorMessage(error);
		} catch {
			problem = authErrorMessage(null); // network failure
		}
		if (!problem) {
			if (row === 'name') await invalidateAll();
			await close(row);
			saved = row;
		}
		pending = false;
	}

	function saveName(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;
		const next = name.trim();
		if (!next) problem = 'Enter a name.';
		else save('name', () => authClient.updateUser({ name: next }));
	}

	function changePassword(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;
		problem = passwordProblem(newPassword);
		if (problem) return;
		save('password', () =>
			authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true })
		);
	}

	async function deleteAccount(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;
		pending = true;
		problem = null;
		try {
			const { error } = await authClient.deleteUser({ password: currentPassword });
			if (error) problem = authErrorMessage(error);
		} catch {
			problem = authErrorMessage(null); // network failure
		}
		// Stays pending on success: there is no account left to act on while the page changes.
		if (problem) pending = false;
		else await goto('/', { invalidateAll: true, state: { accountDeleted: true } });
	}

	/** Escape inside a form cancels it. */
	const cancelOnEscape = (row: Row) => (form: HTMLFormElement) =>
		on(form, 'keydown', (e) => {
			if (e.key === 'Escape' && !pending) close(row);
		});

	const input = 'input bg-base-100 h-11 w-full px-4';
	const row =
		'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-4 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:px-6';
	const term = 'text-secondary col-span-full text-sm sm:col-span-1';
</script>

<svelte:head>
	<title>Profile · StackNote</title>
</svelte:head>

{#snippet actions(row: Row, label: string, style = 'btn-primary')}
	<div role="alert" class="empty:hidden">
		{#if problem}<p class="text-error text-sm">{problem}</p>{/if}
	</div>
	<div class="flex gap-2">
		<button class="btn {style} px-5" type="submit" aria-disabled={pending}>{label}</button>
		<button class="btn btn-ghost px-5" type="button" onclick={() => !pending && close(row)}>
			Cancel
		</button>
	</div>
{/snippet}

<div class="flex items-center gap-4 sm:gap-5">
	<Avatar name={data.user.name} class="size-16 text-2xl sm:size-20 sm:text-3xl" />
	<div class="min-w-0">
		<h1 class="text-[32px] leading-[1.1] font-semibold tracking-[-0.03em] wrap-anywhere">
			{data.user.name}
		</h1>
		<p class="text-secondary mt-1">Joined {joined}</p>
	</div>
</div>

<section class="mt-10" aria-labelledby="ideas-heading">
	<div class="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
		<h2 id="ideas-heading" class="text-xl font-semibold tracking-tight">Your ideas</h2>
		<p class="text-secondary text-sm tabular-nums" data-testid="profile-summary">
			{plural(data.ideaCount, 'idea')}, {plural(data.projectCount, 'project')}
		</p>
	</div>
	<!-- The same bar the project cards use, here for everything the person has saved. -->
	<div class="bg-base-300 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
		{#each STAGES.filter((s) => data.stages[s]) as s, i (s)}
			<span
				class="seg"
				style:--s={i}
				style:flex-grow={data.stages[s]}
				style:background-color={stageColor[s]}
			></span>
		{/each}
	</div>
	{#if data.ideaCount === 0}
		<p class="text-secondary mt-4">
			Nothing saved yet. <a class="text-primary rounded hover:underline" href="/app">
				Add your first idea
			</a>
		</p>
	{:else}
		<ul class="mt-3 -mx-3 grid grid-cols-2 min-[360px]:grid-cols-3 md:grid-cols-6">
			{#each STAGES as s (s)}
				<li>
					<a
						class="hover:bg-base-200 flex flex-col rounded-2xl px-3 py-2 transition-colors"
						href="/app/list?stage={s}"
					>
						<span class="flex items-center gap-2 text-sm">
							<span
								class="size-2.5 shrink-0 rounded-full"
								style:background-color={stageColor[s]}
								aria-hidden="true"
							></span>
							{STAGE_LABELS[s]}
						</span>
						<span
							class="text-2xl font-semibold tabular-nums {data.stages[s] ? '' : 'text-secondary'}"
							data-testid="profile-{s}"
						>
							{data.stages[s] ?? 0}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<section class="mt-10" aria-labelledby="account-heading">
	<h2 id="account-heading" class="mb-3 text-xl font-semibold tracking-tight">Account</h2>
	<div class="bg-base-200 divide-base-content/10 divide-y rounded-2xl">
		<div class={row}>
			<p class="{term} {editing === 'name' ? 'sm:self-start sm:pt-2.5' : ''}">Name</p>
			{#if editing === 'name'}
				<form
					class="col-span-full mt-2 flex max-w-md flex-col gap-3 sm:col-span-2 sm:mt-0"
					method="post"
					aria-label="Edit name"
					onsubmit={saveName}
					{@attach cancelOnEscape('name')}
				>
					<input
						bind:this={nameInput}
						class={input}
						type="text"
						name="name"
						aria-label="Name"
						autocomplete="name"
						maxlength="255"
						required
						bind:value={name}
					/>
					{@render actions('name', 'Save name')}
				</form>
			{:else}
				<p class="font-medium wrap-anywhere">{data.user.name}</p>
				<button
					bind:this={nameButton}
					class="btn btn-sm bg-base-100 px-4"
					type="button"
					aria-label="Edit name"
					disabled={!ready}
					onclick={() => open('name')}
				>
					Edit
				</button>
			{/if}
			<p role="status" class="text-secondary col-span-full text-sm sm:col-start-2">
				{saved === 'name' ? 'Name saved.' : ''}
			</p>
		</div>

		<div class={row}>
			<p class={term}>Email</p>
			<p class="col-span-full font-medium wrap-anywhere sm:col-span-2">{data.user.email}</p>
		</div>

		<div class={row}>
			<p class="{term} {editing === 'password' ? 'sm:self-start' : ''}">Password</p>
			{#if !data.hasPassword}
				<p class="col-span-full sm:col-span-2">
					You sign in with Google, so there's no StackNote password to change.
				</p>
			{:else if editing === 'password'}
				<form
					class="col-span-full mt-2 flex max-w-md flex-col gap-4 sm:col-span-2 sm:mt-0"
					method="post"
					aria-label="Change password"
					onsubmit={changePassword}
					{@attach cancelOnEscape('password')}
				>
					<p class="text-secondary text-[15px]">This signs you out on your other devices.</p>
					<!-- Tells password managers which account the new password is for. -->
					<input
						class="hidden"
						type="email"
						name="username"
						autocomplete="username"
						value={data.user.email}
						readonly
					/>
					<div class="flex flex-col gap-1.5">
						<label class="text-sm font-medium" for="current-password">Current password</label>
						<input
							bind:this={passwordInput}
							id="current-password"
							class={input}
							type="password"
							name="current-password"
							autocomplete="current-password"
							required
							bind:value={currentPassword}
						/>
					</div>
					<div class="flex flex-col gap-1.5">
						<label class="text-sm font-medium" for="new-password">New password</label>
						<input
							id="new-password"
							class={input}
							type="password"
							name="new-password"
							autocomplete="new-password"
							required
							aria-describedby="password-rules"
							bind:value={newPassword}
						/>
						<PasswordRules id="password-rules" password={newPassword} />
					</div>
					{@render actions('password', 'Change password')}
				</form>
			{:else}
				<p class="font-medium" aria-hidden="true">••••••••</p>
				<button
					bind:this={passwordButton}
					class="btn btn-sm bg-base-100 px-4"
					type="button"
					aria-label="Change password"
					disabled={!ready}
					onclick={() => open('password')}
				>
					Change
				</button>
			{/if}
			<p role="status" class="text-secondary col-span-full text-sm sm:col-start-2">
				{saved === 'password' ? 'Password changed. Other devices are signed out.' : ''}
			</p>
		</div>
	</div>
</section>

<section class="mt-10" aria-labelledby="data-heading">
	<h2 id="data-heading" class="mb-3 text-xl font-semibold tracking-tight">Your data</h2>
	<div class="bg-base-200 divide-base-content/10 divide-y rounded-2xl">
		<div class={row}>
			<p class={term}>Download</p>
			<p>A text file with everything you've saved.</p>
			<a
				class="btn btn-sm bg-base-100 px-4"
				href="/app/profile/export"
				aria-label="Download your data"
				data-sveltekit-reload
			>
				Download
			</a>
		</div>

		<div class={row}>
			<p class="{term} {editing === 'delete' ? 'sm:self-start' : ''}">Delete account</p>
			{#if !data.hasPassword}
				<p class="col-span-full sm:col-span-2">
					You sign in with Google, so there's no password to confirm this with. To delete your
					account,
					<a class="text-primary rounded hover:underline" href="/privacy#contact">email us</a>.
				</p>
			{:else if editing === 'delete'}
				<form
					class="col-span-full mt-2 flex max-w-md flex-col gap-4 sm:col-span-2 sm:mt-0"
					method="post"
					aria-label="Delete account"
					onsubmit={deleteAccount}
					{@attach cancelOnEscape('delete')}
				>
					<p>
						This deletes your account{contents} right away. It can't be undone, so download your data
						first if you want to keep it.
					</p>
					<input
						class="hidden"
						type="email"
						name="username"
						autocomplete="username"
						value={data.user.email}
						readonly
					/>
					<div class="flex flex-col gap-1.5">
						<label class="text-sm font-medium" for="delete-password">Current password</label>
						<input
							bind:this={deleteInput}
							id="delete-password"
							class={input}
							type="password"
							name="current-password"
							autocomplete="current-password"
							required
							bind:value={currentPassword}
						/>
					</div>
					{@render actions('delete', 'Delete account', 'btn-error')}
				</form>
			{:else}
				<p>Removes your account and everything in it.</p>
				<button
					bind:this={deleteButton}
					class="btn btn-sm btn-error btn-soft px-4"
					type="button"
					aria-label="Delete account"
					disabled={!ready}
					onclick={() => open('delete')}
				>
					Delete
				</button>
			{/if}
		</div>
	</div>
</section>
