import { useEffect } from "react";
import { DEFAULT_META, SITE_URL } from "../site";
import type { PageMeta } from "../types";

function setHead(path: string, { title, description }: PageMeta) {
  document.title = title;
  if (description) {
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
  }
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE_URL + path);
}

// Sets title, description and canonical for the page, and puts the homepage
// defaults back on unmount — a direct load of /about starts with About's
// pre-rendered tags, so "restore what was there" would leak them onto /.
export default function usePageMeta(path: string, meta: PageMeta | undefined) {
  const title = meta?.title;
  const description = meta?.description ?? "";

  useEffect(() => {
    if (!title) return;
    setHead(path, { title, description });
    return () => setHead("/", DEFAULT_META);
  }, [path, title, description]);
}
