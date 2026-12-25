# www

My personal site: [kuldeeep.is-a.dev](https://kuldeeep.is-a.dev). React, TypeScript and Vite, deployed on Vercel.

## Running it

Needs Node 24.

```sh
npm install
npm run dev
```

| Script              | Does                                       |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Dev server                                 |
| `npm run build`     | Typecheck, then a production build in `dist` |
| `npm run typecheck` | Types only                                 |
| `npm run lint`      | ESLint                                     |
| `npm run preview`   | Serve the production build                 |

Both environment variables are optional:

- `VITE_LISTENBRAINZ_USER`: whose listens the now-playing card shows. Without it the card is hidden.
- `VITE_RESUME`: overrides the resume link.

## Where things are

- `src/data.ts`: projects, playground, work history and social links. Most content edits happen here.
- `src/content/writings`: posts. Add a `YYYY-MM-DD-slug.md` with `title`, `date` and `summary` frontmatter to publish one.
- `src/tools.ts`: what the page can do, shared by the ⌘K palette and WebMCP agents.
- `src/services`: calls to outside APIs. Each returns `null` on failure.
- `src/lib`: theme and now-playing stores, dates, and other non-visual code.
- `build`: Vite plugins that compile the posts and write `sitemap.xml`, `rss.xml` and a pre-rendered page per route.
