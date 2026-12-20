export type Stage =
  "idea" | "exploring" | "planned" | "building" | "shipped" | "parked";

export type SampleIdea = { title: string; meta: string; stage: Stage };

export const stages: { id: Stage; label: string }[] = [
  { id: "idea", label: "Idea" },
  { id: "exploring", label: "Exploring" },
  { id: "planned", label: "Planned" },
  { id: "building", label: "Building" },
  { id: "shipped", label: "Shipped" },
  { id: "parked", label: "Parked" },
];

/** Stage dot colours, defined once. Building follows the theme's primary. */
export const stageColor: Record<Stage, string> = {
  idea: "#8e8e93",
  exploring: "#ff9f0a",
  planned: "#af52de",
  building: "var(--color-primary)",
  shipped: "#34c759",
  parked: "#8e8e93",
};

export const sampleIdeas: SampleIdea[] = [
  {
    title: "Recipe box that scales servings",
    meta: "Added just now",
    stage: "idea",
  },
  {
    title: "Pocket field guide for houseplants",
    meta: "2 days ago",
    stage: "idea",
  },
  { title: "Shared packing lists", meta: "Last week", stage: "idea" },
  { title: "Offline-first habit streaks", meta: "3 notes", stage: "exploring" },
  { title: "Library of local trail maps", meta: "5 notes", stage: "exploring" },
  {
    title: "Seed swap for the neighbourhood",
    meta: "Scope drafted",
    stage: "planned",
  },
  { title: "Weekly review email", meta: "Scope drafted", stage: "planned" },
  {
    title: "Budget planner for trips",
    meta: "4 of 9 tasks done",
    stage: "building",
  },
  { title: "Reading log", meta: "Live", stage: "shipped" },
  { title: "Birthday reminder bot", meta: "Live", stage: "shipped" },
  { title: "Sticker subscription", meta: "Revisit in spring", stage: "parked" },
  { title: "Voice memo transcriber", meta: "Waiting on time", stage: "parked" },
];
