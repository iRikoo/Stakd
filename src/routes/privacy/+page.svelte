<script lang="ts">
	import HomeShell from '#lib/components/home/HomeShell.svelte';

	const contents = [
		{ id: 'what-we-collect', title: 'What we collect' },
		{ id: 'how-we-collect-it', title: 'How we collect it' },
		{ id: 'why-we-use-it', title: 'Why we use it, and our basis' },
		{ id: 'cookies-and-analytics', title: 'Cookies and analytics' },
		{ id: 'who-we-share-it-with', title: 'Who we share it with' },
		{ id: 'storage-and-retention', title: 'Storage and retention' },
		{ id: 'security', title: 'Security' },
		{ id: 'your-rights', title: 'Your rights' },
		{ id: 'contact', title: 'Contact' },
		{ id: 'changes', title: 'Changes' }
	];

	// Jump without touching history: a new entry (or a SvelteKit navigation) would make the
	// nav's Back button stay on this page instead of leaving it.
	function jump(e: MouseEvent, id: string) {
		if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		const section = document.getElementById(id);
		section?.focus({ preventScroll: true });
		section?.scrollIntoView();
	}
</script>

<svelte:head>
	<title>Privacy Notice · StackNote</title>
	<meta
		name="description"
		content="How StackNote handles your personal data under the Data Privacy Act of 2012."
	/>
</svelte:head>

<HomeShell back>
	<div class="mx-auto max-w-[1920px] px-5 pt-10 pb-12 leading-[1.6]">
		<header class="flex flex-col gap-4 pb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
			<div>
				<h1
					class="text-base-content text-[clamp(32px,4.4vw,48px)] leading-[1.1] font-medium tracking-[-0.02em]"
				>
					Privacy Notice
				</h1>
				<p class="text-secondary mt-3 text-sm">
					Last updated: <time datetime="2026-12-22">December 22, 2026</time>
				</p>
			</div>
			<p class="text-secondary max-w-[640px] text-lg">
				StackNote is operated by Raiven Ramos. This notice explains how we handle your personal data
				under the Data Privacy Act of 2012 (RA 10173).
			</p>
		</header>

		<div
			class="lg:grid lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[220px_minmax(0,1fr)] xl:gap-12"
		>
			<div class="hidden lg:block">
				<nav
					aria-label="On this page"
					class="border-base-content/10 sticky top-20 border-t pt-6 text-sm"
				>
					<p class="text-base-content mb-2 font-medium">On this page</p>
					<ul>
						{#each contents as { id, title } (id)}
							<li>
								<a
									href="#{id}"
									onclickcapture={(e) => jump(e, id)}
									class="text-secondary hover:text-base-content hover:bg-base-content/5 focus-visible:outline-primary -mx-2 block rounded-lg px-2 py-1 transition-colors focus-visible:outline-2"
								>
									{title}
								</a>
							</li>
						{/each}
					</ul>
				</nav>
			</div>

			<article
				class="text-secondary [&_h2]:text-base-content gap-x-8 lg:columns-2 xl:gap-x-12 2xl:columns-3 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:text-xl [&_h2]:font-medium [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
			>
				<section
					id="what-we-collect"
					aria-labelledby="what-we-collect-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="what-we-collect-heading">What we collect</h2>
					<ul>
						<li>Your name and email address.</li>
						<li>Your password, stored only as a secure hash, if you sign up with email.</li>
						<li>
							Your Google account ID, profile picture and the sign-in tokens Google issues, if you
							sign in with Google. We never receive your Google password.
						</li>
						<li>The ideas, notes and projects you create.</li>
						<li>Your IP address and browser type, recorded with each sign-in session.</li>
					</ul>
				</section>
				<section
					id="how-we-collect-it"
					aria-labelledby="how-we-collect-it-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="how-we-collect-it-heading">How we collect it</h2>
					<p>
						From the forms you fill in when you sign up and use StackNote, from Google if you choose
						to sign in with it, and automatically from your browser through cookies and requests to
						our server.
					</p>
				</section>
				<section
					id="why-we-use-it"
					aria-labelledby="why-we-use-it-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="why-we-use-it-heading">Why we use it, and our basis</h2>
					<ul>
						<li>
							To create your account, sign you in, and save and show your ideas. We need this to
							provide the service you signed up for (contract).
						</li>
						<li>
							To keep accounts secure, including counting sign-in attempts per IP address to slow
							down password guessing (legitimate interest).
						</li>
						<li>To answer your privacy requests (legal obligation).</li>
					</ul>
				</section>
				<section
					id="cookies-and-analytics"
					aria-labelledby="cookies-and-analytics-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="cookies-and-analytics-heading">Cookies and analytics</h2>
					<p>
						We use a sign-in cookie to keep you signed in, a theme cookie to remember light or dark
						mode, and a guide cookie to remember that you closed the welcome tour. Signing in with
						Google also uses a short-lived security cookie. We do not use ads, analytics or tracking
						cookies.
					</p>
				</section>
				<section
					id="who-we-share-it-with"
					aria-labelledby="who-we-share-it-with-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="who-we-share-it-with-heading">Who we share it with</h2>
					<p>
						Your ideas, notes and projects are not shown to other users. Our hosting provider stores
						data for us: [hosting provider]. If you sign in with Google, Google handles that sign-in
						under its own privacy policy; we do not send it your ideas or notes. We do not sell your
						personal data.
					</p>
				</section>
				<section
					id="storage-and-retention"
					aria-labelledby="storage-and-retention-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="storage-and-retention-heading">Storage and retention</h2>
					<p>
						We store data in [hosting location] and keep it while your account exists. You can
						delete ideas and projects yourself at any time. To delete your account, email us and we
						will delete it and everything saved in it within 30 days. Sign-in attempt counts are
						kept by IP address, separately from your account, so they are not removed with it.
					</p>
				</section>
				<section
					id="security"
					aria-labelledby="security-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="security-heading">Security</h2>
					<p>
						We protect your data with hashed passwords, limits on repeated sign-in attempts, and
						checks that only let you open or change items in your own account.
					</p>
				</section>
				<section
					id="your-rights"
					aria-labelledby="your-rights-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="your-rights-heading">Your rights</h2>
					<p>
						You may ask to be informed about, access, correct, erase, block, or receive a copy of
						your data, or object to its processing. You may also claim damages where the law allows
						and file a complaint with the National Privacy Commission (<a
							href="https://privacy.gov.ph"
						>
							privacy.gov.ph
						</a>).
					</p>
				</section>
				<section
					id="contact"
					aria-labelledby="contact-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="contact-heading">Contact</h2>
					<p>
						Raiven Ramos, <a href="mailto:raivenramos554@gmail.com">raivenramos554@gmail.com</a>
					</p>
				</section>
				<section
					id="changes"
					aria-labelledby="changes-heading"
					tabindex="-1"
					class="border-base-content/10 scroll-mt-20 break-inside-avoid border-t py-6 focus:outline-none"
				>
					<h2 id="changes-heading">Changes</h2>
					<p>We will post updates here with a new date.</p>
				</section>
			</article>
		</div>
	</div>
</HomeShell>
