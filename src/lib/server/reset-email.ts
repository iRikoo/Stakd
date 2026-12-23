export type Email = { subject: string; text: string; html: string };

function escapeHtml(s: string): string {
	return s
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

/**
 * Has no name in it on purpose: anyone can sign up with someone else's address and any name, so
 * greeting by name would let them put their own words and links in an email we send.
 */
export function resetEmail(url: string): Email {
	const intro = 'Someone asked to reset the password for your StackNote account.';
	const action = 'Choose a new password';
	const note =
		"The link works once, for one hour. If you didn't ask for this, ignore this email and your password stays the same.";
	return {
		subject: 'Reset your StackNote password',
		text: `Hi,\n\n${intro}\n\n${action}:\n${url}\n\n${note}\n`,
		html: `<p>Hi,</p><p>${intro}</p><p><a href="${escapeHtml(url)}">${action}</a></p><p>${note}</p>`
	};
}
