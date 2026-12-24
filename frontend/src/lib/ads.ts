import { useEffect, useState } from "react";
import { initialAds } from "@/data/articles";

const KEY = "blanc_ads";
export type Ad = (typeof initialAds)[number];

export function loadAds(): Ad[] {
  try {
    const saved: Record<string, boolean> = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return initialAds.map((a) => ({ ...a, active: saved[a.id] ?? a.active }));
  } catch { return initialAds; }
}
export function saveAds(ads: Ad[]) {
  localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(ads.map((a) => [a.id, a.active]))));
  window.dispatchEvent(new Event("blanc:ads"));
}
/** true jika slot iklan aktif (mengikuti pengaturan di Blanc Studio) */
export function useAdActive(id?: string) {
  const [on, setOn] = useState(() => (id ? (loadAds().find((a) => a.id === id)?.active ?? true) : true));
  useEffect(() => {
    if (!id) return;
    const f = () => setOn(loadAds().find((a) => a.id === id)?.active ?? true);
    window.addEventListener("blanc:ads", f);
    return () => window.removeEventListener("blanc:ads", f);
  }, [id]);
  return on;
}
