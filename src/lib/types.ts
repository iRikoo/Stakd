export type PublicUser = { name: string; email: string; image: string | null };

/** What every page may know about the visitor: just enough to render navigation. */
export type NavUser = { name: string };
