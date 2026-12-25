import { useCategories } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CoverPicker } from "./CoverPicker";
import type { Meta } from "./SettingsSheet";

/** Bagian yang wajib diisi sebelum terbit. Kosong = siap diterbitkan. */
export function missingForPublish(meta: Meta, hasBody: boolean): string[] {
  const missing: string[] = [];
  if (!hasBody) missing.push("Isi tulisan");
  if (!meta.cover) missing.push("Thumbnail");
  if (!meta.excerpt.trim()) missing.push("Ringkasan");
  if (!meta.category) missing.push("Kategori");
  if (!meta.seoTitle.trim()) missing.push("Judul SEO");
  if (!meta.seoDesc.trim()) missing.push("Deskripsi SEO");
  return missing;
}

function Field({ label, error, hint, children }: { label: string; error?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label} <span className="text-red-600" aria-hidden>*</span></Label>
      {children}
      {(error || hint) && <p className={`text-xs ${error ? "text-red-600" : "text-neutral-500"}`}>{error ? `${label} wajib diisi` : hint}</p>}
    </div>
  );
}

/** Konfirmasi sebelum menerbitkan. Semua data penting wajib lengkap dulu. */
export function PublishDialog({ open, meta, hasBody, busy, onChange, onConfirm, onClose }: {
  open: boolean; meta: Meta; hasBody: boolean; busy: boolean;
  onChange: (m: Meta) => void; onConfirm: () => void; onClose: () => void;
}) {
  const { categories } = useCategories();
  const set = <K extends keyof Meta>(k: K, v: Meta[K]) => onChange({ ...meta, [k]: v });
  const missing = missingForPublish(meta, hasBody);
  const lacks = (name: string) => missing.includes(name);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Terbitkan tulisan?</DialogTitle>
          <DialogDescription>Semua kolom bertanda * wajib diisi sebelum tulisan bisa diterbitkan.</DialogDescription>
        </DialogHeader>

        {!hasBody && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">Isi tulisan masih kosong. Tulis sesuatu dulu.</p>}

        <Field label="Thumbnail" error={lacks("Thumbnail")}><CoverPicker value={meta.cover} onChange={(v) => set("cover", v)} /></Field>
        <Field label="Ringkasan" error={lacks("Ringkasan")} hint="Satu-dua kalimat yang tampil di kartu artikel">
          <Textarea className="!h-auto py-2" rows={2} value={meta.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
        </Field>
        <Field label="Kategori" error={lacks("Kategori")}>
          <Combobox value={meta.category} onValueChange={(v) => set("category", v)} placeholder="Pilih kategori" searchPlaceholder="Cari kategori…" emptyText="Kategori tidak ditemukan." options={categories.map((c) => ({ value: c.slug, label: c.name }))} />
        </Field>
        <Field label="Judul SEO" error={lacks("Judul SEO")} hint={`${meta.seoTitle.length}/60 karakter`}>
          <Input value={meta.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} />
        </Field>
        <Field label="Deskripsi SEO" error={lacks("Deskripsi SEO")} hint={`${meta.seoDesc.length}/160 karakter`}>
          <Textarea className="!h-auto py-2" rows={3} value={meta.seoDesc} onChange={(e) => set("seoDesc", e.target.value)} />
        </Field>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>Batal</Button>
          <Button onClick={onConfirm} disabled={busy || missing.length > 0}>{busy ? "Menerbitkan…" : "Terbitkan"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
