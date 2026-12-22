/** Pages that run the navbar search against themselves; every other app page sends it to the List. */
const SEARCH_ROUTES = ['/app', '/app/list', '/app/inbox', '/app/shipped', '/app/projects/[id]'];

export type NavSearch = {
	/** True when the page searches itself. */
	here: boolean;
	q: string;
	/** The page's other params (not `q`, not `/action` keys), one per name, first value wins. */
	hidden: [string, string][];
};

type Params = Pick<URLSearchParams, 'get'> & Iterable<[string, string]>;

export function navSearch(url: { searchParams: Params }, routeId: string | null): NavSearch {
	const here = SEARCH_ROUTES.includes(routeId ?? '');
	if (!here) return { here, q: '', hidden: [] };
	const seen = new Map<string, string>();
	for (const [k, v] of url.searchParams) {
		if (k === 'q' || k.startsWith('/') || seen.has(k)) continue;
		seen.set(k, v);
	}
	return { here, q: (url.searchParams.get('q') ?? '').trim(), hidden: [...seen] };
}
