<script lang="ts">
	import HomeShell from '#lib/components/home/HomeShell.svelte';
</script>

<svelte:head>
	<title>Privacy · StackNote</title>
	<meta name="description" content="What StackNote stores about you and who can see it." />
</svelte:head>

<HomeShell>
	<article class="mx-auto max-w-[680px] px-6 pt-16 pb-24 sm:pt-24">
		<h1 class="text-[clamp(32px,4.4vw,48px)] leading-[1.1] font-medium tracking-[-0.02em]">
			Privacy
		</h1>
		<p class="text-secondary mt-4 text-lg leading-[1.5]">
			StackNote is a private space for your project ideas. Here is what it keeps and who can
			see it.
		</p>

		<h2 class="mt-12 text-xl font-medium">Your ideas are yours</h2>
		<p class="text-secondary mt-3 leading-[1.6]">
			Your ideas, notes and projects are visible only to you. Every page and every change checks
			that you are signed in and that the item belongs to your account. Nothing is shared or
			published.
		</p>

		<h2 class="mt-10 text-xl font-medium">What is stored</h2>
		<p class="text-secondary mt-3 leading-[1.6]">
			Your name and email address, so you can sign in. If you use email and a password, the password
			is stored only as a secure hash. If you sign in with Google, Google confirms who you are and
			no password is stored here; your profile picture and the sign-in tokens Google issues are saved
			with your account. Then the ideas, notes and projects you create.
		</p>
		<p class="text-secondary mt-3 leading-[1.6]">
			To keep your account safe, each sign-in session records your IP address and browser type, and
			sign-in attempts are counted per IP address to slow down password guessing.
		</p>

		<h2 class="mt-10 text-xl font-medium">Cookies</h2>
		<p class="text-secondary mt-3 leading-[1.6]">
			A sign-in cookie keeps you signed in, a theme cookie remembers whether you chose light or
			dark, and a guide cookie remembers that you closed the welcome tour. There are no ads,
			analytics or tracking cookies.
		</p>
	</article>
</HomeShell>
