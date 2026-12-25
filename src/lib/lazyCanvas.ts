import { lazy, type ComponentType } from "react";

/**
 * Loads a physics canvas after first paint, keeping matter-js out of the main
 * bundle. If the chunk can't be fetched (say, a deploy replaced it) it renders
 * nothing: without the catch, a missing toy would take the whole page down.
 */
export function lazyCanvas<P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
) {
  return lazy<ComponentType<P>>(() => load().catch(() => ({ default: () => null })));
}
