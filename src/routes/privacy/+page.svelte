<script lang="ts">
	import HomeShell from '#lib/components/home/HomeShell.svelte';
</script>

<svelte:head>
	<title>Privacy Notice · Stakd</title>
	<meta
		name="description"
		content="How Stakd handles your personal data under the Data Privacy Act of 2012."
	/>
</svelte:head>

<HomeShell back>
	<div class="mx-auto max-w-[120rem] px-5 pt-10 pb-12 leading-[1.6]">
		<header class="flex flex-col gap-4 pb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
			<div>
				<h1
					class="text-base-content text-[clamp(2rem,4.4vw,3rem)] leading-[1.1] font-medium tracking-[-0.02em]"
				>
					Privacy Notice
				</h1>
				<p class="text-secondary mt-3 text-sm">
					Last updated: <time datetime="2026-12-23">December 23, 2026</time>
				</p>
			</div>
			<p class="text-secondary max-w-[40rem] text-justify text-lg hyphens-auto">
				Stakd is operated by Raiven Ramos. This notice explains how we handle your personal data
				under the Data Privacy Act of 2012 (RA 10173).
			</p>
		</header>

		<article
			class="text-secondary text-justify hyphens-auto [&>section]:border-base-content/10 [&_h2]:text-base-content [&>section]:break-inside-avoid [&>section]:border-t [&>section]:py-6 gap-x-8 lg:columns-2 xl:gap-x-12 2xl:columns-3 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:text-xl [&_h2]:font-medium [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5"
		>
			<section id="what-we-collect" aria-labelledby="what-we-collect-heading">
				<h2 id="what-we-collect-heading">What we collect</h2>
				<ul>
					<li>Your name and email address.</li>
					<li>Your password, stored only as a secure hash, if you sign up with email.</li>
					<li>
						Your Google account ID, profile picture address and the sign-in tokens Google issues, if
						you sign in with Google. We never receive your Google password.
					</li>
					<li>
						What you save in Stakd: ideas, notes, projects, steps, tags and links, with the dates
						you added or changed them and moved them between stages.
					</li>
					<li>Your IP address and browser type, recorded with each sign-in session.</li>
				</ul>
			</section>
			<section id="how-we-collect-it" aria-labelledby="how-we-collect-it-heading">
				<h2 id="how-we-collect-it-heading">How we collect it</h2>
				<p>
					From the forms you fill in when you sign up and use Stakd, from Google if you choose to
					sign in with it, and automatically from your browser through cookies and requests to our
					server.
				</p>
			</section>
			<section id="why-we-use-it" aria-labelledby="why-we-use-it-heading">
				<h2 id="why-we-use-it-heading">Why we use it, and our basis</h2>
				<ul>
					<li>
						To create your account, sign you in, and save and show your ideas. We need this to
						provide the service you signed up for (contract).
					</li>
					<li>
						To keep accounts secure, including counting sign-in attempts per IP address to slow down
						password guessing (legitimate interest).
					</li>
					<li>To email you a password reset link when you ask for one (contract).</li>
					<li>To answer your privacy requests (legal obligation).</li>
				</ul>
			</section>
			<section id="cookies-and-analytics" aria-labelledby="cookies-and-analytics-heading">
				<h2 id="cookies-and-analytics-heading">Cookies and analytics</h2>
				<p>
					We use a sign-in cookie to keep you signed in, a theme cookie to remember light or dark
					mode, and a guide cookie to remember whether you started, finished or hid the “Get
					started” checklist. Signing in with Google also uses a short-lived security cookie. We do
					not use ads, analytics or tracking cookies.
				</p>
			</section>
			<section id="who-we-share-it-with" aria-labelledby="who-we-share-it-with-heading">
				<h2 id="who-we-share-it-with-heading">Who we share it with</h2>
				<p>
					What you save is not shown to other users. It is encrypted in our database, so it cannot
					be read there directly. As the operator, we hold the key, so we could technically unlock
					it. We cannot see your password. Vercel runs the site for us, so everything you send and
					your IP address pass through its servers. Our database provider, TiDB Cloud by PingCAP,
					stores your data for us on Amazon Web Services servers. Password reset emails are sent
					through Gmail by Google, which receives your email address and the message. If you sign in
					with Google, Google handles that sign-in under its own privacy policy; we do not send it
					your ideas or notes. We do not sell your personal data.
				</p>
			</section>
			<section id="storage-and-retention" aria-labelledby="storage-and-retention-heading">
				<h2 id="storage-and-retention-heading">Storage and retention</h2>
				<p>
					The site's server and database are in Singapore, so your data is handled and stored
					outside the Philippines. We keep it while your account exists. You can delete ideas,
					projects or your whole account yourself at any time. Deleting your account, from your
					profile, removes it and everything saved in it from our database right away. Sign-in
					attempt counts are kept by IP address, separately from your account, so they are not
					removed with it.
				</p>
			</section>
			<section id="security" aria-labelledby="security-heading">
				<h2 id="security-heading">Security</h2>
				<p>
					We encrypt your ideas, notes, links, tags, steps and project names before saving them.
					Your name, email address, and the stages and dates of your ideas are not encrypted this
					way. We also protect your data with hashed passwords, limits on repeated sign-in attempts,
					and checks that only let you open or change items in your own account.
				</p>
			</section>
			<section id="your-rights" aria-labelledby="your-rights-heading">
				<h2 id="your-rights-heading">Your rights</h2>
				<p>
					You may ask to be informed about, access, correct, erase, block, or receive a copy of your
					data, or object to its processing. You can download what you have saved, correct your name
					and delete your account from your profile. For anything else, email us. You may also claim
					damages where the law allows and file a complaint with the National Privacy Commission (<a
						href="https://privacy.gov.ph"
					>
						privacy.gov.ph
					</a>).
				</p>
			</section>
			<section id="contact" aria-labelledby="contact-heading">
				<h2 id="contact-heading">Contact</h2>
				<p>
					Raiven Ramos, <a href="mailto:raivenramos554@gmail.com">raivenramos554@gmail.com</a>
				</p>
			</section>
			<section id="changes" aria-labelledby="changes-heading">
				<h2 id="changes-heading">Changes</h2>
				<p>We will post updates here with a new date.</p>
			</section>
		</article>
	</div>
</HomeShell>
