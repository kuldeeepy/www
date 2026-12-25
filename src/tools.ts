// One list of what this page can do, consumed twice:
//   - by an agent, via WebMCP (src/lib/webmcp.ts)
//   - by a human, via the ⌘K palette (src/components/CommandPalette.tsx)
//
// That's the whole bet. Writing tools for agents is speculative work today;
// writing them once and getting a command palette out of it is not.

import { GIT_URL, projects, socialLinks, workHistory } from "./data";
import { getTheme, toggleTheme } from "./lib/theme";
import { writings } from "./lib/writings";
import { getLastSong } from "./services/listenbrainz";

export type ToolArgs = Record<string, unknown>;

export type InputSchema = {
  type: "object";
  properties: Record<string, { type: "string"; description: string; enum: string[] }>;
  required?: string[];
};

export type Tool = {
  name: string;
  /** "read" returns data worth showing; "act" navigates or changes something. */
  kind: "read" | "act";
  title: string;
  description: string;
  inputSchema: InputSchema;
  run: (args: ToolArgs) => string | Promise<string>;
};

const NO_INPUT: InputSchema = { type: "object", properties: {} };

const json = (value: unknown) => JSON.stringify(value, null, 2);

function open(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
  return `Opened ${url}`;
}

// Agents don't reliably keep the case of an enum value.
function findByName<T>(items: T[], nameOf: (item: T) => string, name: unknown) {
  const wanted = String(name).toLowerCase();
  return items.find((item) => nameOf(item).toLowerCase() === wanted);
}

/** `navigate` is the one thing a tool can't reach on its own: the router. */
export function buildTools(navigate: (path: string) => void): Tool[] {
  return [
    // ── Reads ────────────────────────────────────────────────────────────
    {
      name: "get_projects",
      kind: "read",
      title: "List projects",
      description:
        "List Kuldeep's side projects. Each has a short description and, where they exist, a live demo URL and a source code URL.",
      inputSchema: NO_INPUT,
      run: () =>
        json(
          projects.map((p) => ({
            name: p.name,
            description: p.short,
            demo: p.demo ?? null,
            code: p.code ?? null,
          })),
        ),
    },
    {
      name: "get_writings",
      kind: "read",
      title: "List writings",
      description:
        "List the posts Kuldeep has written, newest first, with publication date and the path to read them.",
      inputSchema: NO_INPUT,
      run: () =>
        json(
          writings.map((w) => ({
            title: w.title,
            date: w.date,
            path: `/writings/${w.slug}`,
          })),
        ),
    },
    {
      name: "get_experience",
      kind: "read",
      title: "List work experience",
      description: "Kuldeep's work history: company, role, location and dates.",
      inputSchema: NO_INPUT,
      run: () =>
        json(
          workHistory.map((w) => ({
            company: w.company,
            role: w.role,
            location: w.location,
            from: w.start,
            to: w.end ?? "present",
            url: w.link,
          })),
        ),
    },
    {
      name: "get_now_playing",
      kind: "read",
      title: "What's playing",
      description:
        "The track Kuldeep is listening to on Spotify right now, or the last one he played.",
      inputSchema: NO_INPUT,
      run: async () => {
        const song = await getLastSong();
        if (!song) return "Couldn't reach the music service.";
        const { title, artist, nowPlaying, url } = song;
        return json({ title, artist, nowPlaying, url: url || null });
      },
    },

    // ── Actions ──────────────────────────────────────────────────────────
    {
      name: "open_now_playing",
      kind: "act",
      title: "Open current track on Spotify",
      description:
        "Open the track Kuldeep is currently playing (or last played) on Spotify.",
      inputSchema: NO_INPUT,
      run: async () => {
        const song = await getLastSong();
        return song?.url ? open(song.url) : "No track link available.";
      },
    },
    {
      name: "open_social",
      kind: "act",
      title: "Open a social profile",
      description:
        "Open one of Kuldeep's profiles or his resume in a new tab.",
      inputSchema: {
        type: "object",
        properties: {
          platform: {
            type: "string",
            description: "Which profile to open",
            enum: socialLinks.map((l) => l.label),
          },
        },
        required: ["platform"],
      },
      run: ({ platform }) => {
        const link = findByName(socialLinks, (l) => l.label, platform);
        return link ? open(link.href) : `No profile called "${platform}".`;
      },
    },
    {
      name: "open_project",
      kind: "act",
      title: "Open a project",
      description:
        "Open a project's live demo, or its source if there is no demo.",
      inputSchema: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "Project name",
            enum: projects.map((p) => p.name),
          },
        },
        required: ["name"],
      },
      run: ({ name }) => {
        const p = findByName(projects, (x) => x.name, name);
        return p ? open(p.demo ?? p.code) : `No project called "${name}".`;
      },
    },
    {
      name: "read_writing",
      kind: "act",
      title: "Read a post",
      description: "Navigate to one of Kuldeep's posts.",
      inputSchema: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Post title",
            enum: writings.map((w) => w.title),
          },
        },
        required: ["title"],
      },
      run: ({ title }) => {
        const w = findByName(writings, (x) => x.title, title);
        if (!w) return `No post called "${title}".`;
        navigate(`/writings/${w.slug}`);
        return `Opening "${w.title}".`;
      },
    },
    {
      name: "open_github",
      kind: "act",
      title: "Open GitHub profile",
      description: "Open Kuldeep's GitHub profile.",
      inputSchema: NO_INPUT,
      run: () => open(GIT_URL),
    },
    {
      name: "toggle_theme",
      kind: "act",
      title: "Switch theme",
      description:
        "Switch the site between light and dark mode. Takes no arguments — it flips whichever mode is active.",
      inputSchema: NO_INPUT,
      run: () => {
        toggleTheme();
        return `Theme is now ${getTheme()}.`;
      },
    },
  ];
}
