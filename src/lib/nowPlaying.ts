import { useSyncExternalStore } from "react";
import { getLastSong, type Song } from "../services/listenbrainz";

// The phone disc and the edge card mount together, so they share one poller:
// a single request per tick, fanned out to every mounted widget. It re-checks
// every 30s while the tab is visible (ListenBrainz allows 30 req / 10s per IP;
// each tick is 2), pauses in background tabs, and refreshes on return.
const POLL_MS = 30_000;

type Snapshot = { song: Song | null; loaded: boolean };

let snapshot: Snapshot = { song: null, loaded: false };
let inFlight = false;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

async function refresh() {
  if (inFlight) return;
  inFlight = true;
  const latest = await getLastSong().finally(() => {
    inFlight = false;
  });

  const song = latest ?? snapshot.song; // keep the last good song on a failed tick
  if (snapshot.loaded && JSON.stringify(song) === JSON.stringify(snapshot.song)) return;
  snapshot = { song, loaded: true };
  listeners.forEach((notify) => notify());
}

function stopPolling() {
  clearInterval(timer);
  timer = undefined;
}

function syncPolling() {
  stopPolling();
  if (document.hidden) return;
  void refresh();
  timer = setInterval(() => void refresh(), POLL_MS);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    syncPolling();
    document.addEventListener("visibilitychange", syncPolling);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stopPolling();
      document.removeEventListener("visibilitychange", syncPolling);
    }
  };
}

const getSnapshot = () => snapshot;

export const useNowPlaying = () => useSyncExternalStore(subscribe, getSnapshot);
