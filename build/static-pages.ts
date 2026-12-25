import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Plugin } from "vite";

import { DEFAULT_META, PAGE_META, SITE_URL, writingMeta } from "../src/site";
import type { PageMeta, Writing } from "../src/types";
import { readWritings } from "./writings";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const writingPath = (post: Writing) => `/writings/${post.slug}`;

function sitemap(posts: Writing[]) {
  const urls = [
    ...["/", ...Object.keys(PAGE_META)].map((path) => ({ path, date: "" })),
    ...posts.map((post) => ({ path: writingPath(post), date: post.date })),
  ];
  const entries = urls.map(
    ({ path, date }) =>
      `  <url><loc>${SITE_URL}${path}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;
}

// Carries full post HTML: dev.to's feed import builds drafts from it.
function rss(posts: Writing[]) {
  const items = posts.map(
    (post) => `  <item>
    <title>${escapeHtml(post.title)}</title>
    <link>${SITE_URL}${writingPath(post)}</link>
    <guid>${SITE_URL}${writingPath(post)}</guid>
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <description>${escapeHtml(post.summary)}</description>
    <content:encoded><![CDATA[${post.html.replaceAll("]]>", "]]]]><![CDATA[>")}]]></content:encoded>
  </item>`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>Kuldeep Yadav — Writings</title>
  <link>${SITE_URL}/writings</link>
  <description>${escapeHtml(PAGE_META["/writings"].description)}</description>
  <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
</channel>
</rss>
`;
}

type PageOptions = PageMeta & { path: string; type?: "website" | "article"; body?: string };

function renderPage(
  template: string,
  { path, title, description, type = "website", body = "" }: PageOptions,
) {
  const url = SITE_URL + path;
  // Replacer functions, because a `$` in a replacement string is special and
  // post content is free to contain one.
  const fill = (html: string, pattern: RegExp, value: string) =>
    html.replace(pattern, (_, before: string) => before + value);

  let html = template;
  html = fill(html, /(<title>)[^<]*/, escapeHtml(title));
  html = fill(html, /(<meta\s+name="description"\s+content=")[^"]*/, escapeHtml(description));
  html = fill(html, /(<link rel="canonical" href=")[^"]*/, url);
  html = fill(html, /(property="og:type" content=")[^"]*/, type);
  html = fill(html, /(property="og:title" content=")[^"]*/, escapeHtml(title));
  html = fill(html, /(property="og:description" content=")[^"]*/, escapeHtml(description));
  html = fill(html, /(property="og:url" content=")[^"]*/, url);
  html = fill(html, /(<div id="root">)/, body);
  return html;
}

/**
 * Build-time output for crawlers that don't run JS (LinkedIn, X, Slack, Bing):
 * sitemap.xml, rss.xml, and an index.html per route with its own <head>.
 * Vercel serves these files before the SPA rewrite kicks in.
 */
export function staticPages(): Plugin {
  let outDir = "dist";

  return {
    name: "static-pages",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    generateBundle() {
      const posts = readWritings();
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap(posts) });
      this.emitFile({ type: "asset", fileName: "rss.xml", source: rss(posts) });
    },
    closeBundle() {
      const template = readFileSync(join(outDir, "index.html"), "utf8");
      const pages: PageOptions[] = [
        ...Object.entries(PAGE_META).map(([path, meta]) => ({ path, ...meta })),
        ...readWritings().map((post) => {
          const { title, description } = writingMeta(post);
          return {
            path: writingPath(post),
            title,
            description: description || DEFAULT_META.description,
            type: "article" as const,
            // The article itself goes in #root so no-JS crawlers can read it; React
            // replaces it on mount with the same content in the real layout.
            body: `<main class="page-main"><article><h1>${escapeHtml(post.title)}</h1><div class="prose">${post.html}</div></article></main>`,
          };
        }),
      ];

      for (const page of pages) {
        const dir = join(outDir, page.path);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, "index.html"), renderPage(template, page));
      }
    },
  };
}
