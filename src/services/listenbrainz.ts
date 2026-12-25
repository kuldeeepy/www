import { fetchJson } from "./http";

// ListenBrainz: free, open and key-free for public listen data. Last.fm now
// requires a paid Pro account on the API key owner, so it was dropped.
const API = "https://api.listenbrainz.org/1/user";

export type Song = {
  title: string;
  artist: string;
  /** Empty when no cover could be found. */
  albumArt: string;
  nowPlaying: boolean;
  /** UTC epoch in seconds; null while playing now. */
  playedAt: number | null;
  /** Empty when there is nothing to link to. */
  url: string;
};

type TrackMetadata = {
  track_name?: string;
  artist_name?: string;
  additional_info?: { origin_url?: string; spotify_id?: string };
  mbid_mapping?: { caa_release_mbid?: string } | null;
};
type Listen = { listened_at?: number; track_metadata?: TrackMetadata };
type ListensResponse = { payload?: { listens?: Listen[] } };

function songUrl({ additional_info, artist_name = "", track_name = "" }: TrackMetadata) {
  const link = additional_info?.origin_url || additional_info?.spotify_id;
  if (typeof link === "string" && link.startsWith("http")) return link;
  const query = `${artist_name} ${track_name}`.trim();
  return query ? `https://open.spotify.com/search/${encodeURIComponent(query)}` : "";
}

function coverArt(meta: TrackMetadata) {
  const release = meta.mbid_mapping?.caa_release_mbid;
  return release ? `https://coverartarchive.org/release/${release}/front-250` : "";
}

function toSong(listen: Listen, nowPlaying: boolean): Song {
  const meta = listen.track_metadata ?? {};
  return {
    title: meta.track_name ?? "",
    artist: meta.artist_name ?? "",
    albumArt: coverArt(meta),
    nowPlaying,
    playedAt: nowPlaying ? null : (listen.listened_at ?? null),
    url: songUrl(meta),
  };
}

// Listens that ListenBrainz hasn't mapped to MusicBrainz yet (always the case
// for "playing now") have no cover; Spotify's public oEmbed has one, key-free.
// Cached per track, since the widget re-checks every 30s.
const spotifyCovers = new Map<string, string>();

async function spotifyCover(trackUrl: string) {
  if (!trackUrl.startsWith("https://open.spotify.com/track/")) return "";
  const cached = spotifyCovers.get(trackUrl);
  if (cached !== undefined) return cached;
  try {
    const { thumbnail_url: cover = "" } = await fetchJson<{ thumbnail_url?: string }>(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(trackUrl)}`,
    );
    spotifyCovers.set(trackUrl, cover);
    return cover;
  } catch {
    return ""; // no cover is fine; the widget shows a plain disc
  }
}

const latestListen = async (url: string) =>
  (await fetchJson<ListensResponse>(url)).payload?.listens?.[0];

/** What's playing now, else the last thing played, else null. */
export async function getLastSong(): Promise<Song | null> {
  const user = import.meta.env.VITE_LISTENBRAINZ_USER;
  if (!user) return null;

  // Either request may fail on its own; the other is still worth showing.
  const base = `${API}/${encodeURIComponent(user)}`;
  const [playing, recent] = await Promise.all([
    latestListen(`${base}/playing-now`).catch(() => undefined),
    latestListen(`${base}/listens?count=1`).catch(() => undefined),
  ]);

  const last = recent && toSong(recent, false);
  const song = playing ? toSong(playing, true) : last;
  if (!song) return null;

  // playing-now listens aren't mapped to MusicBrainz yet, so borrow the cover
  // from the last listen when it's the same track.
  const borrowed = last?.title === song.title ? last.albumArt : "";
  const albumArt = song.albumArt || borrowed || (await spotifyCover(song.url));
  return { ...song, albumArt };
}
