export type Theme = 'light' | 'dark';
/** What the theme menu offers. 'system' follows the device and is stored as no cookie at all. */
export type ThemeChoice = Theme | 'system';

export const THEME_COOKIE = 'theme';

export function parseTheme(v: string | undefined | null): Theme | null {
	return v === 'light' || v === 'dark' ? v : null;
}

/** The attribute to put on `<html>`, with a leading space, or '' to let the system setting decide. */
export function themeAttr(t: Theme | null): string {
	return t ? ` data-theme="notes-${t}"` : '';
}

/** Where to send the browser after a native theme post: the same-origin referer path, else /app. */
export function themeRedirect(referer: string | null, origin: string): string {
	const fallback = '/app';
	if (!referer) return fallback;
	let url: URL;
	try {
		url = new URL(referer);
	} catch {
		return fallback;
	}
	if (url.origin !== origin) return fallback;
	// `//host` would be read as a protocol-relative URL, so only a single leading slash passes.
	if (!url.pathname.startsWith('/') || url.pathname.startsWith('//')) return fallback;
	return url.pathname + url.search;
}

const HTML_OPEN = '<html lang="en"%app.theme%>';

/** Fills the theme placeholder on the `<html>` tag only, so text elsewhere is never rewritten. */
export function injectTheme(html: string, attr: string): string {
	return html.replace(HTML_OPEN, `<html lang="en"${attr}>`);
}
