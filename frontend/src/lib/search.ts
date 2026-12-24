import Fuse from "fuse.js";
import { publishedArticles, type Article, type Block } from "@/data/articles";

const bodyText = (blocks: Block[]) =>
  blocks
    .map((b) => {
      if ("text" in b) return b.text;
      if ("items" in b) return b.items.join(" ");
      return "";
    })
    .join(" ");

const docs = publishedArticles.map((a) => ({ ...a, content: bodyText(a.body) }));

const fuse = new Fuse(docs, {
  keys: [
    { name: "title", weight: 0.5 },
    { name: "excerpt", weight: 0.2 },
    { name: "tags", weight: 0.2 },
    { name: "content", weight: 0.1 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
  minMatchCharLength: 2,
});

export function searchArticles(query: string, category?: string): Article[] {
  const q = query.trim();
  let list: Article[] = q ? fuse.search(q).map((r) => r.item) : [];
  if (category) list = list.filter((a) => a.category === category);
  return list;
}

/** bagi teks menjadi potongan yang cocok dengan kata kunci (untuk highlight) */
export function highlightParts(text: string, query: string): Array<{ text: string; hit: boolean }> {
  const words = query.trim().split(/\s+/).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return [{ text, hit: false }];
  const re = new RegExp(`(${words.join("|")})`, "gi");
  const exact = new RegExp(`^(${words.join("|")})$`, "i");
  return text.split(re).filter(Boolean).map((t) => ({ text: t, hit: exact.test(t) }));
}

const KEY = "blanc_recent_search";
export const getRecent = (): string[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
};
export const pushRecent = (q: string) => {
  if (!q.trim()) return;
  const next = [q, ...getRecent().filter((x) => x !== q)].slice(0, 5);
  localStorage.setItem(KEY, JSON.stringify(next));
};
export const clearRecent = () => localStorage.removeItem(KEY);
