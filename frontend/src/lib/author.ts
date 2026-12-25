import { useSyncExternalStore } from "react";
import { getAuthor, type Author } from "./blog";

// Data penulis diambil dari tabel users lewat API, dimuat sekali lalu dipakai bersama.
let current: Author | null = null;
let started = false;
const listeners = new Set<() => void>();

function load() {
  if (started) return;
  started = true;
  getAuthor()
    .then((a) => { current = a; listeners.forEach((l) => l()); })
    .catch(() => { started = false; });
}

/** `null` selama data belum dimuat. */
export function useAuthor() {
  load();
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => current);
}
