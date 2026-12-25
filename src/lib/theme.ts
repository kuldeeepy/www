import { useSyncExternalStore } from "react";
import type { Theme } from "../types";

// One theme for the whole app, kept outside React so the canvases and the
// WebMCP tools can read and flip it without a component handing it to them.
const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();

function initialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

let theme = initialTheme();

function apply(next: Theme) {
  theme = next;
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(STORAGE_KEY, next);
  listeners.forEach((notify) => notify());
}

// Runs on import, before the first render, so no route flashes the wrong theme.
apply(theme);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getTheme = () => theme;

export function toggleTheme() {
  apply(theme === "dark" ? "light" : "dark");
}

export const useTheme = () => useSyncExternalStore(subscribe, getTheme);
