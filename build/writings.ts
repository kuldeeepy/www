import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { marked } from "marked";
import type { Plugin } from "vite";

import type { Writing } from "../src/types";

const WRITINGS_DIR = "src/content/writings";

// Splits `--- frontmatter --- body` into { meta, body }.
function parseFrontmatter(raw: string) {
  const [, head = "", body = raw] = /^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/.exec(raw) ?? [];

  const meta: Partial<Record<string, string>> = {};
  for (const line of head.split("\n")) {
    const colon = line.indexOf(":");
    if (colon !== -1) meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { meta, body };
}

/** Frontmatter wins; the `YYYY-MM-DD-slug.md` filename fills in what it leaves out. */
function parseWriting(path: string, raw: string): Writing {
  const { meta, body } = parseFrontmatter(raw);
  const file = basename(path, ".md");
  const [, date = "", slug = file] = /^(\d{4}-\d{2}-\d{2})-(.+)$/.exec(file) ?? [];

  return {
    slug: meta.slug || slug,
    date: meta.date || date,
    title: meta.title || file,
    summary: meta.summary || "",
    html: marked.parse(body, { async: false }),
  };
}

/** Every post on disk, newest first. */
export function readWritings(): Writing[] {
  return readdirSync(WRITINGS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const path = join(WRITINGS_DIR, file);
      return parseWriting(path, readFileSync(path, "utf8"));
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Compiles each post to a `Writing` at build time, so the markdown parser never
 * ships to the browser.
 */
export function writings(): Plugin {
  return {
    name: "writings",
    enforce: "pre",
    transform(code, id) {
      if (!id.endsWith(".md") || !id.includes(WRITINGS_DIR)) return;
      return {
        code: `export default ${JSON.stringify(parseWriting(id, code))}`,
        map: { mappings: "" },
      };
    },
  };
}
