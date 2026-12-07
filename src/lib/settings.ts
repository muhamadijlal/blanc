const KEY = "blanc_autosave_ms";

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

export function getAutosaveMs(): number {
  const n = Number(localStorage.getItem(KEY));
  return Number.isFinite(n) && localStorage.getItem(KEY) !== null ? n : 30_000;
}
export const setAutosaveMs = (ms: number) => localStorage.setItem(KEY, String(ms));
