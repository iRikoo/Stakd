import { mkdir, writeFile } from 'node:fs/promises';
import { createTransport } from 'nodemailer';
import { dev } from '$app/env';
import { EMAIL_FROM, SMTP_HOST, SMTP_PASSWORD, SMTP_PORT, SMTP_USER } from '$app/env/private';
import type { Email } from './reset-email.ts';

const configured = Boolean(SMTP_USER && SMTP_PASSWORD);

/** Without email settings, development still works: emails are saved as files instead. */
export const emailEnabled = dev || configured;

/** True when nothing is really sent, so the page can say so. Never the case once online. */
export const emailSavedOnly = dev && !configured;

const port = Number(SMTP_PORT ?? 465);
const transport = configured
	? createTransport({
			host: SMTP_HOST ?? 'smtp.gmail.com',
			port,
			secure: port === 465,
			requireTLS: true,
			auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
			connectionTimeout: 10_000,
			greetingTimeout: 10_000,
			socketTimeout: 15_000
		})
	: null;

const OUTBOX = '.mail';

export async function sendEmail(to: string, email: Email): Promise<void> {
	// Test accounts use `.test` addresses, which don't exist, so those are never really sent.
	if (dev && (!transport || to.endsWith('.test'))) {
		await mkdir(OUTBOX, { recursive: true });
		const file = `${OUTBOX}/${to.replace(/[^\w.@+-]/g, '_')}.txt`;
		await writeFile(file, `To: ${to}\nSubject: ${email.subject}\n\n${email.text}`);
		console.info(`Email saved to ${file}`);
		return;
	}
	if (!transport) throw new Error('Email is not set up');
	await transport.sendMail({ from: EMAIL_FROM ?? `StackNote <${SMTP_USER}>`, to, ...email });
}
