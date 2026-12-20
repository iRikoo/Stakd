<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import ConfirmDialog from '#lib/components/app/ConfirmDialog.svelte';
	import { STAGES, STAGE_LABELS } from '#lib/stages.ts';

	let { data, form } = $props();

	let saving = $state(false);
	const err = $derived(form?.action === 'save' && 'message' in form ? form : null);
	const v = $derived(
		err && 'values' in err && err.values
			? err.values
			: {
					title: data.idea.title,
					body: data.idea.body ?? '',
					projectId: data.idea.projectId ?? 'inbox',
					stage: data.idea.stage as string
				}
	);
	// `?saved` comes from a native save. Remember it, then drop it from the URL so a reload
	// or a shared link doesn't show the notice again.
	let savedFromUrl = $state(page.url.searchParams.has('saved'));
	const saved = $derived((form?.action === 'save' && 'ok' in form && form.ok) || savedFromUrl);

	// A later form result (success or error) replaces the notice from the URL.
	$effect(() => {
		if (form) savedFromUrl = false;
	});

	onMount(() => {
		if (!page.url.searchParams.has('saved')) return;
		const clean = new URL(page.url.href);
		clean.searchParams.delete('saved');
		replaceState(clean.pathname + clean.search, page.state);
	});
</script>

<svelte:head>
	<title>{data.idea.title} · StackNote</title>
</svelte:head>

<a class="text-secondary text-sm" href="/app">Back to ideas</a>
<h1 class="mt-3 mb-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">Edit idea</h1>

<form
	method="POST"
	action="?/save"
	class="flex flex-col gap-5"
	{@attach (node) =>
		enhance(node, () => {
			saving = true;
			return async ({ update }) => {
				await update({ reset: false });
				saving = false;
			};
		}).destroy}
>
	<div>
		<label class="text-secondary mb-1.5 block px-5 text-sm" for="title">Title</label>
		<input
			id="title"
			name="title"
			type="text"
			class="input bg-base-200 h-12 w-full rounded-full border-0 px-5"
			value={v.title}
			maxlength="200"
			aria-invalid={err?.field === 'title' ? 'true' : undefined}
		/>
		{#if err?.field === 'title'}
			<p role="alert" class="text-error mt-2 px-5 text-sm">{err.message}</p>
		{/if}
	</div>
	<div>
		<label class="text-secondary mb-1.5 block px-5 text-sm" for="body">Note</label>
		<textarea
			id="body"
			name="body"
			rows="6"
			class="textarea bg-base-200 w-full rounded-2xl border-0 px-5 py-3"
			aria-invalid={err?.field === 'body' ? 'true' : undefined}>{v.body}</textarea
		>
		{#if err?.field === 'body'}
			<p role="alert" class="text-error mt-2 px-5 text-sm">{err.message}</p>
		{/if}
	</div>
	<div class="grid gap-5 sm:grid-cols-2">
		<div>
			<label class="text-secondary mb-1.5 block px-5 text-sm" for="projectId">Project</label>
			<select
				id="projectId"
				name="projectId"
				class="select bg-base-200 h-12 w-full rounded-full border-0 px-5"
			>
				<option value="inbox" selected={v.projectId === 'inbox'}>Inbox</option>
				{#each data.projects as p (p.id)}
					<option value={p.id} selected={p.id === v.projectId}>{p.name}</option>
				{/each}
			</select>
			{#if err?.field === 'projectId'}
				<p role="alert" class="text-error mt-2 px-5 text-sm">{err.message}</p>
			{/if}
		</div>
		<div>
			<label class="text-secondary mb-1.5 block px-5 text-sm" for="stage">Stage</label>
			<select
				id="stage"
				name="stage"
				class="select bg-base-200 h-12 w-full rounded-full border-0 px-5"
			>
				{#each STAGES as s (s)}
					<option value={s} selected={s === v.stage}>{STAGE_LABELS[s]}</option>
				{/each}
			</select>
			{#if err?.field === 'stage'}
				<p role="alert" class="text-error mt-2 px-5 text-sm">{err.message}</p>
			{/if}
		</div>
	</div>
	<div class="flex items-center gap-3">
		<button class="btn btn-primary rounded-full px-8" type="submit" disabled={saving}
			>Save changes</button
		>
		{#if saved && !err}<span class="text-secondary text-sm" role="status">Saved.</span>{/if}
	</div>
</form>

<div class="border-base-300 mt-10 border-t pt-6">
	<ConfirmDialog
		title="Delete this idea? This can't be undone."
		confirmLabel="Delete"
		action="?/delete"
		triggerLabel="Delete idea"
	/>
</div>
