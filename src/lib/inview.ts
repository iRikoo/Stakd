/**
 * Svelte attachment: sets `data-inview` on the node the first time it scrolls into view.
 * While waiting it sets `data-pending`, so CSS can hide content only once JS is running
 * (server-rendered and no-JS pages always show everything).
 * With reduced motion (or no IntersectionObserver) it is set at once, so CSS shows the end state.
 */
export function inview(node: HTMLElement): () => void {
	const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
	if (reduce || typeof IntersectionObserver === 'undefined') {
		node.dataset.inview = '';
		return () => {};
	}
	node.dataset.pending = '';
	const io = new IntersectionObserver(
		(entries) => {
			if (entries.some((e) => e.isIntersecting)) {
				delete node.dataset.pending;
				node.dataset.inview = '';
				io.disconnect();
			}
		},
		{ threshold: 0.25 }
	);
	io.observe(node);
	return () => io.disconnect();
}
