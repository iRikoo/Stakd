export type PublicUser = { name: string; email: string };

/** What every page may know about the visitor: just enough to render navigation. */
export type NavUser = { name: string };

export type { Idea, Project } from '#lib/server/data/index.ts';
export type { Stage } from '#lib/stages.ts';
