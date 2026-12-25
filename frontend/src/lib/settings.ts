import { useEffect, useSyncExternalStore } from "react";
import { get, put } from "./api";

/** Pengaturan blog. Sumbernya tabel `settings` di database (lewat API), bukan localStorage. */
export interface Settings {
  siteName: string;
  tagline: string;
  authorRole: string;
  authorBio: string;
  seoDescription: string;
  /** jeda simpan otomatis editor (ms). 0 = mati */
  autosaveMs: number;
  /** slot iklan: id -> aktif. Slot yang tidak ada di sini memakai nilai bawaannya. */
  ads: Record<string, boolean>;
  /** materi iklan per slot: gambar banner (path unggahan) dan link tujuan */
  adCreatives: Record<string, { image: string | null; link: string | null }>;
}
export type SettingsPatch = Partial<Omit<Settings, "ads" | "adCreatives">> & { ads?: Record<string, boolean>; adCreatives?: Record<string, { image?: string; link?: string }>; authorName?: string; github?: string; avatar?: string };

/** pilihan jeda simpan otomatis (ms). 0 = mati, simpan manual dengan Ctrl/Cmd+S */
export const autosaveOptions: Array<{ value: string; label: string }> = [
  { value: "5000", label: "5 detik" },
  { value: "15000", label: "15 detik" },
  { value: "30000", label: "30 detik" },
  { value: "60000", label: "1 menit" },
  { value: "120000", label: "2 menit" },
  { value: "300000", label: "5 menit" },
  { value: "0", label: "Mati (simpan manual)" },
];

// Nilai sementara sampai data dari server tiba.
let current: Settings = {
  siteName: "Blanc", tagline: "", authorRole: "", authorBio: "", seoDescription: "", autosaveMs: 30_000, ads: {}, adCreatives: {},
};
let loaded = false;
const listeners = new Set<() => void>();
const publish = (next: Settings) => { current = next; listeners.forEach((l) => l()); };

export async function loadSettings() {
  try { publish(await get<Settings>("/settings")); loaded = true; } catch { /* pakai nilai sementara */ }
}

/** Simpan perubahan ke server, lalu perbarui nilai yang dipakai seluruh aplikasi. */
export async function saveSettings(patch: SettingsPatch) {
  publish(await put<Settings>("/admin/settings", patch));
  loaded = true;
}

export function useSettings(): Settings {
  useEffect(() => { if (!loaded) void loadSettings(); }, []);
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => current);
}
