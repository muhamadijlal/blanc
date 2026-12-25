import { useEffect, useSyncExternalStore } from "react";
import { listCategories, type Category } from "./blog";

// Daftar kategori dimuat sekali lalu dipakai bersama oleh semua komponen.
let items: Category[] = [];
let loaded: Promise<void> | null = null;
const listeners = new Set<() => void>();
const set = (next: Category[]) => { items = next; listeners.forEach((l) => l()); };

export function loadCategories(force = false) {
  if (force || !loaded) loaded = listCategories().then(set).catch(() => { loaded = null; });
  return loaded;
}

export function useCategories() {
  const list = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => items);
  useEffect(() => { void loadCategories(); }, []);
  return { categories: list, nameOf: (slug: string) => list.find((c) => c.slug === slug)?.name ?? slug, reload: () => loadCategories(true) };
}
