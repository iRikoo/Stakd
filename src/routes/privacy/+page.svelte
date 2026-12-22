<script lang="ts">
	import HomeShell from '#lib/components/home/HomeShell.svelte';
</script>

<svelte:head>
	<title>Privacy Notice · StackNote</title>
	<meta
		name="description"
		content="How StackNote handles your personal data under the Data Privacy Act of 2012."
	/>
</svelte:head>

<HomeShell back>
	<article
		class="[&_h2]:text-base-content text-secondary mx-auto max-w-[680px] px-6 pt-16 pb-24 leading-[1.6] sm:pt-24 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-medium [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
	>
		<h1
			class="text-base-content text-[clamp(32px,4.4vw,48px)] leading-[1.1] font-medium tracking-[-0.02em]"
		>
			Privacy Notice
		</h1>
		<p class="text-sm">Last updated: <time datetime="2026-12-22">December 22, 2026</time></p>
		<p class="text-lg">
			StackNote is operated by Raiven Ramos. This notice explains how we handle your personal data
			under the Data Privacy Act of 2012 (RA 10173).
		</p>

		<h2>What we collect</h2>
		<ul>
			<li>Your name and email address.</li>
			<li>Your password, stored only as a secure hash, if you sign up with email.</li>
			<li>
				Your Google account ID, profile picture and the sign-in tokens Google issues, if you sign in
				with Google. We never receive your Google password.
			</li>
			<li>The ideas, notes and projects you create.</li>
			<li>Your IP address and browser type, recorded with each sign-in session.</li>
		</ul>

		<h2>How we collect it</h2>
		<p>
			From the forms you fill in when you sign up and use StackNote, from Google if you choose to
			sign in with it, and automatically from your browser through cookies and requests to our
			server.
		</p>

		<h2>Why we use it, and our basis</h2>
		<ul>
			<li>
				To create your account, sign you in, and save and show your ideas. We need this to provide
				the service you signed up for (contract).
			</li>
			<li>
				To keep accounts secure, including counting sign-in attempts per IP address to slow down
				password guessing (legitimate interest).
			</li>
			<li>To answer your privacy requests (legal obligation).</li>
		</ul>

		<h2>Cookies and analytics</h2>
		<p>
			We use a sign-in cookie to keep you signed in, a theme cookie to remember light or dark mode,
			and a guide cookie to remember that you closed the welcome tour. Signing in with Google also
			uses a short-lived security cookie. We do not use ads, analytics or tracking cookies.
		</p>

		<h2>Who we share it with</h2>
		<p>
			Your ideas, notes and projects are not shown to other users. Our hosting provider stores data
			for us: [hosting provider]. If you sign in with Google, Google handles that sign-in under its
			own privacy policy; we do not send it your ideas or notes. We do not sell your personal data.
		</p>

		<h2>Storage and retention</h2>
		<p>
			We store data in [hosting location] and keep it while your account exists. You can delete
			ideas and projects yourself at any time. To delete your account, email us and we will delete
			it and everything saved in it within 30 days. Sign-in attempt counts are kept by IP address,
			separately from your account, so they are not removed with it.
		</p>

		<h2>Security</h2>
		<p>
			We protect your data with hashed passwords, limits on repeated sign-in attempts, and checks
			that only let you open or change items in your own account.
		</p>

		<h2>Your rights</h2>
		<p>
			You may ask to be informed about, access, correct, erase, block, or receive a copy of your
			data, or object to its processing. You may also claim damages where the law allows and file a
			complaint with the National Privacy Commission (<a href="https://privacy.gov.ph"
				>privacy.gov.ph</a
			>).
		</p>

		<h2>Contact</h2>
		<p>
			Raiven Ramos, <a href="mailto:raivenramos554@gmail.com">raivenramos554@gmail.com</a>
		</p>

		<h2>Changes</h2>
		<p>We will post updates here with a new date.</p>
	</article>
</HomeShell>
