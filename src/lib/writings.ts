import type { Writing } from "../types";

// Auto-discovers every markdown file in src/content/writings, compiled to a
// Writing by build/writings.ts. To publish: drop a `YYYY-MM-DD-slug.md` file in
// that folder and push.
const files = import.meta.glob<Writing>("../content/writings/*.md", {
  import: "default",
  eager: true,
});

/** Newest first. */
export const writings = Object.values(files).sort((a, b) => b.date.localeCompare(a.date));

export const getWriting = (slug: string | undefined) => writings.find((w) => w.slug === slug);
