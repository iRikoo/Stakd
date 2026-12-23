export type PasswordRule = { id: string; label: string; met: boolean };

const RULES = [
	{ id: 'length', label: 'At least 8 characters', test: (pw: string) => [...pw].length >= 8 },
	{ id: 'upper', label: 'One uppercase letter', test: (pw: string) => /\p{Lu}/u.test(pw) },
	{ id: 'lower', label: 'One lowercase letter', test: (pw: string) => /\p{Ll}/u.test(pw) },
	{ id: 'number', label: 'One number', test: (pw: string) => /\d/.test(pw) },
	{
		id: 'special',
		label: 'One special character, like ! or @',
		test: (pw: string) => /[^\p{L}\p{M}\p{N}\s]/u.test(pw)
	}
];

/** What a new password needs, and which parts this one has. */
export function passwordRules(password: string): PasswordRule[] {
	return RULES.map(({ id, label, test }) => ({ id, label, met: test(password) }));
}

export function passwordOk(password: unknown): boolean {
	return typeof password === 'string' && RULES.every((r) => r.test(password));
}

/** "Your password still needs: one number." or null when it meets every rule. */
export function passwordProblem(password: string): string | null {
	const missing = passwordRules(password).filter((r) => !r.met);
	if (missing.length === 0) return null;
	const list = missing.map((r) => r.label[0].toLowerCase() + r.label.slice(1));
	return `Your password still needs: ${list.join('; ')}.`;
}
