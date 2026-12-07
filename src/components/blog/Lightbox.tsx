import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { ImageBox } from "@/components/blog/ui";

export interface LightboxState { seeds: number[]; index: number; group: string }

export function Lightbox({ state, onChange }: { state: LightboxState | null; onChange: (s: LightboxState | null) => void }) {
  const [zoom, setZoom] = useState(false);
  const idx = state?.index ?? 0;
  const total = state?.seeds.length ?? 0;

  useEffect(() => setZoom(false), [idx, state?.group]);

  useEffect(() => {
    if (!state) return;
    const go = (d: number) => onChange({ ...state, index: (state.index + d + total) % total });
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      else if (e.key === "ArrowRight" && total > 1) go(1);
      else if (e.key === "ArrowLeft" && total > 1) go(-1);
    };
    addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [state, total, onChange]);

  return (
    <AnimatePresence>
      {state && (
        <motion.div className="fixed inset-0 z-[90] flex items-center justify-center bg-neutral-950" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} role="dialog" aria-modal="true" aria-label="Pratinjau gambar">
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 text-white md:p-6">
            <span className="font-mono text-xs tabular-nums text-neutral-400">{idx + 1} / {total}</span>
            <div className="flex gap-2">
              <button onClick={() => setZoom((z) => !z)} className="rounded-md p-2 hover:bg-white/10" aria-label={zoom ? "Perkecil" : "Perbesar"}>{zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}</button>
              <button onClick={() => onChange(null)} className="rounded-md p-2 hover:bg-white/10" aria-label="Tutup"><X className="size-5" /></button>
            </div>
          </div>

          {total > 1 && (
            <>
              <button onClick={() => onChange({ ...state, index: (idx - 1 + total) % total })} className="absolute left-2 z-10 rounded-md p-3 text-white hover:bg-white/10 md:left-6" aria-label="Sebelumnya"><ChevronLeft className="size-6" /></button>
              <button onClick={() => onChange({ ...state, index: (idx + 1) % total })} className="absolute right-2 z-10 rounded-md p-3 text-white hover:bg-white/10 md:right-6" aria-label="Berikutnya"><ChevronRight className="size-6" /></button>
            </>
          )}

          <div className="flex h-full w-full items-center justify-center overflow-hidden p-4 md:p-16" onClick={(e) => e.target === e.currentTarget && onChange(null)}>
            <motion.div animate={{ scale: zoom ? 1.8 : 1 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="w-full max-w-5xl" style={{ cursor: zoom ? "zoom-out" : "zoom-in" }} onClick={() => setZoom((z) => !z)}>
              <ImageBox seed={state.seeds[idx]} layoutId={`${state.group}-${idx}`} className="aspect-[3/2]" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
