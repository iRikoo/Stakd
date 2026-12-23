import type { IdeaFilter } from '#lib/server/data/index.ts';
import { isStage, type Stage } from '#lib/stages.ts';

const MAX_Q = 200;

export type ViewQuery = {
	q: string;
	project: '' | 'inbox' | string;
	stage: '' | Stage;
	tag: string;
	sort: 'created' | 'updated' | 'priority';
};

/** Reads the view state from the URL; anything unknown falls back to the default. */
export function parseViewQuery(
	url: URL,
	projectIds: readonly string[],
	tags: readonly string[] = []
): ViewQuery {
	const p = url.searchParams;
	const project = p.get('project') ?? '';
	const stage = p.get('stage') ?? '';
	const tag = p.get('tag') ?? '';
	const sort = p.get('sort');
	return {
		q: (p.get('q') ?? '').trim().slice(0, MAX_Q),
		project: project === 'inbox' || projectIds.includes(project) ? project : '',
		stage: isStage(stage) ? stage : '',
		tag: tags.includes(tag) ? tag : '',
		sort: sort === 'updated' || sort === 'priority' ? sort : 'created'
	};
}

export function toFilter(v: ViewQuery): IdeaFilter {
	const f: IdeaFilter = {};
	if (v.q) f.q = v.q;
	if (v.project === 'inbox') f.inbox = true;
	else if (v.project) f.projectId = v.project;
	if (v.stage) f.stage = v.stage;
	if (v.tag) f.tag = v.tag;
	if (v.sort !== 'created') f.sort = v.sort;
	return f;
}

/** The query string without the `/action` keys SvelteKit adds to form posts. */
export function queryWithoutActions(search: string): string {
	const params = new URLSearchParams(search);
	for (const key of [...params.keys()]) if (key.startsWith('/')) params.delete(key);
	return params.toString();
}

/**
 * The form action URL for `name` that keeps the page's current query string, so a native
 * (no-JS) post can send the browser back to the same filtered or searched view.
 */
export function actionHref(url: { search: string }, name: string): string {
	const qs = queryWithoutActions(url.search);
	return `?/${name}` + (qs ? '&' + qs : '');
}
