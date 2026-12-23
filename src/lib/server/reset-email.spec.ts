import { expect, it } from 'vitest';
import { resetEmail } from './reset-email.ts';

const url = 'http://localhost:5173/api/auth/reset-password/abc?callbackURL=%2Freset-password&x=1';

it('carries the link in both versions', () => {
	const mail = resetEmail(url);
	expect(mail.subject).toBe('Reset your StackNote password');
	expect(mail.text).toContain(url);
	expect(mail.html).toContain(url.replaceAll('&', '&amp;'));
	expect(mail.text).toContain('one hour');
});
