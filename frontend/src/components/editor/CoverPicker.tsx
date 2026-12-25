import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { assetUrl, uploadImage } from "@/lib/blog";

const MAX_MB = 5;

/** Pilih dan unggah gambar thumbnail. `value` = path gambar di server ("/uploads/…") atau null. */
export function CoverPicker({ value, onChange }: { value: string | null; onChange: (path: string | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const pick = async (file?: File) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("File harus berupa gambar"); return; }
    if (file.size > MAX_MB * 1024 * 1024) { toast.error(`Ukuran gambar maksimal ${MAX_MB} MB`); return; }
    setBusy(true);
    try { onChange(await uploadImage(file)); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Gagal mengunggah gambar"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="relative grid aspect-[16/9] w-full place-items-center overflow-hidden rounded-md border border-dashed border-neutral-300 bg-neutral-50 text-sm text-neutral-500 hover:border-neutral-500 disabled:opacity-60">
        {value ? <img src={assetUrl(value)} alt="Thumbnail" className="size-full object-cover" /> : <span className="flex items-center gap-2"><ImagePlus className="size-4" /> Unggah thumbnail</span>}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="size-5 animate-spin" aria-label="Mengunggah" /></span>}
      </button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => pick(e.target.files?.[0])} />
      {value && <button type="button" onClick={() => onChange(null)} className="mt-1.5 text-xs text-neutral-500 underline underline-offset-4">Hapus thumbnail</button>}
    </div>
  );
}
