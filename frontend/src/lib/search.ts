// Pencarian dilakukan oleh API backend (parameter q). Di sini hanya bantuan tampilan dan riwayat pencarian.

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
