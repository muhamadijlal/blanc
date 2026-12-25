import { initialAds } from "@/data/articles";
import { useSettings } from "./settings";

export type Ad = (typeof initialAds)[number] & { image: string | null; link: string | null };

/** Daftar slot iklan beserta status aktifnya (dari pengaturan di database). */
export function useAds(): Ad[] {
  const { ads, adCreatives } = useSettings();
  return initialAds.map((a) => ({ ...a, active: ads[a.id] ?? a.active, image: adCreatives[a.id]?.image ?? null, link: adCreatives[a.id]?.link ?? null }));
}

/** Slot iklan berdasarkan id. Tanpa id (atau id tidak dikenal) dianggap aktif dan belum berisi iklan. */
export function useAd(id?: string): Pick<Ad, "active" | "image" | "link"> {
  const ads = useAds();
  return ads.find((a) => a.id === id) ?? { active: true, image: null, link: null };
}
