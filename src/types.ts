export type Theme = "light" | "dark";

export type PageMeta = { title: string; description: string };

export type Writing = {
  slug: string;
  /** "YYYY-MM-DD", or empty when neither frontmatter nor filename has one. */
  date: string;
  title: string;
  summary: string;
  html: string;
};

export type Project = {
  name: string;
  short: string;
  tag?: string;
  /** Screenshot. Without one the card shows the first letter of the name. */
  shot?: string;
} & (
  // At least one of the two, so a card always has somewhere to go.
  | { demo: string; code?: string }
  | { demo?: undefined; code: string }
);

export type PlaygroundItem = { name: string; url: string };

export type Job = {
  role: string;
  company: string;
  location: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM"; null means current. */
  end: string | null;
  link: string;
  /** A real logo fills the tile; a favicon is a small glyph and gets padding. */
  logo?: string;
  favicon?: string;
};

export type SocialName = "twitter" | "github" | "linkedin" | "leetcode" | "mail" | "cv";

export type SocialLink = { label: string; href: string; social: SocialName };
