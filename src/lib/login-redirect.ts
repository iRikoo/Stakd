/** The sign-in URL that returns the visitor to `url` afterwards. */
export function loginRedirectPath(url: URL): string {
	return `/login?redirectTo=${encodeURIComponent(url.pathname + url.search)}`;
}
