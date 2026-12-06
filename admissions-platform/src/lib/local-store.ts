"use client";
import { useCallback, useSyncExternalStore } from "react";

/**
 * A tiny localStorage-backed store for the free tools, so they work without an
 * account. Nothing stored here leaves the visitor's browser.
 */
const cache = new Map<string, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  const hit = cache.get(key);
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    // Storage is blocked (private mode, an embedded frame). Keep working from memory for this visit.
    return hit ? (hit.value as T) : fallback;
  }
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useLocalStore<T>(key: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(read(key, fallback)) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // Storage may be unavailable (private mode); the tool still works for this visit.
        cache.set(key, { raw: null, value: resolved });
      }
      listeners.forEach((l) => l());
    },
    [key, fallback],
  );
  return [value, set];
}
