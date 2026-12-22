import { ValidationError } from './errors.ts';

const MAX_LINK = 500;

/**
 * A link as a full http(s) address, or null when blank. "github.com/me" gets https added.
 * Only http and https pass, so a stored link is always safe to put in an href.
 */
export function cleanLink(raw: string | null): string | null {
	if (raw === null) return null;
	if (typeof raw !== 'string') throw new ValidationError('link', 'Link must be text');
	const text = raw.trim();
	if (text === '') return null;
	const invalid = new ValidationError('link', 'Enter a web address, like github.com/you/project.');
	let url: URL;
	try {
		url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
	} catch {
		throw invalid;
	}
	const web = url.protocol === 'https:' || url.protocol === 'http:';
	const host = url.hostname === 'localhost' || /[^.]\.[^.]/.test(url.hostname);
	if (!web || !host || url.username || url.password) throw invalid;
	if (url.href.length > MAX_LINK) {
		throw new ValidationError('link', `Link must be at most ${MAX_LINK} characters`);
	}
	return url.href;
}
