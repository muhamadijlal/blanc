import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { COVER_SIZE, assetUrl, uploadCover } from "@/lib/blog";

const MAX_MB = 5;
const SIZE_LABEL = `${COVER_SIZE.width} × ${COVER_SIZE.height} px`;

/** dimensi gambar sebelum diunggah; null bila file tidak bisa dibaca sebagai gambar */
const readSize = (file: File) => new Promise<{ width: number; height: number } | null>((resolve) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  const done = (size: { width: number; height: number } | null) => { URL.revokeObjectURL(url); resolve(size); };
  img.onload = () => done({ width: img.naturalWidth, height: img.naturalHeight });
  img.onerror = () => done(null);
  img.src = url;
});

/** Pilih dan unggah gambar thumbnail. `value` = path gambar di server ("/uploads/…") atau null. */
export function CoverPicker({ value, onChange }: { value: string | null; onChange: (path: string | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (file?: File) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) { setError("File harus berupa gambar."); return; }
    if (file.size > MAX_MB * 1024 * 1024) { setError(`Ukuran file maksimal ${MAX_MB} MB.`); return; }
    const size = await readSize(file);
    if (!size) { setError("Gambar tidak bisa dibaca."); return; }
    if (size.width !== COVER_SIZE.width || size.height !== COVER_SIZE.height) {
      setError(`Dimensi harus tepat ${SIZE_LABEL}. Gambar ini ${size.width} × ${size.height} px.`);
      return;
    }
    setBusy(true);
    try { onChange(await uploadCover(file)); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Gagal mengunggah gambar"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="relative grid aspect-[16/9] w-full place-items-center overflow-hidden rounded-md border border-dashed border-neutral-300 bg-neutral-50 text-sm text-neutral-500 hover:border-neutral-500 disabled:opacity-60">
        {value ? <img src={assetUrl(value)} alt="Thumbnail" className="size-full object-cover" /> : <span className="flex flex-col items-center gap-1"><span className="flex items-center gap-2"><ImagePlus className="size-4" /> Unggah thumbnail</span><span className="font-mono text-xs text-neutral-400">{SIZE_LABEL}</span></span>}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="size-5 animate-spin" aria-label="Mengunggah" /></span>}
      </button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => pick(e.target.files?.[0])} />
      {error ? <p role="alert" className="mt-1.5 text-xs text-red-600">{error}</p> : <p className="mt-1.5 text-xs text-neutral-500">Harus tepat {SIZE_LABEL}, maksimal {MAX_MB} MB.</p>}
      {value && <button type="button" onClick={() => onChange(null)} className="mt-1.5 text-xs text-neutral-500 underline underline-offset-4">Hapus thumbnail</button>}
    </div>
  );
}
