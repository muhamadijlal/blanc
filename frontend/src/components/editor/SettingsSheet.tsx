import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { Template } from "@/data/articles";
import { useCategories } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export interface Meta {
  cover: string | null; slug: string; category: string; tags: string[]; template: Template; excerpt: string; seoTitle: string; seoDesc: string;
}

const templates: Array<{ id: Template; name: string; note: string }> = [
  { id: "classic", name: "A · Klasik", note: "Judul, lalu cover, 3 kolom" },
  { id: "hero", name: "B · Hero", note: "Cover layar penuh di atas" },
  { id: "split", name: "C · Split", note: "Judul kiri, gambar kanan" },
];

function Preview({ id }: { id: Template }) {
  const bar = "rounded-[1px] bg-neutral-300";
  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-white p-1.5">
      {id === "classic" && <div className="space-y-1"><div className={cn(bar, "h-1.5 w-3/4 !bg-neutral-900")} /><div className="h-6 rounded-[1px] bg-neutral-200" /><div className="flex gap-1"><div className={cn(bar, "h-8 w-1/5")} /><div className={cn(bar, "h-8 flex-1")} /><div className={cn(bar, "h-8 w-1/5")} /></div></div>}
      {id === "hero" && <div className="relative"><div className="h-12 rounded-[1px] bg-neutral-800" /><div className="absolute bottom-1 left-1 h-1.5 w-2/3 rounded-[1px] bg-white" /><div className="mx-auto mt-1.5 space-y-1"><div className={cn(bar, "h-1 w-3/5")} /><div className={cn(bar, "h-1 w-3/5")} /></div></div>}
      {id === "split" && <div className="flex gap-1.5"><div className="flex-1 space-y-1 pt-2"><div className={cn(bar, "h-2 w-full !bg-neutral-900")} /><div className={cn(bar, "h-2 w-2/3 !bg-neutral-900")} /><div className={cn(bar, "h-1 w-full")} /></div><div className="h-[52px] flex-1 rounded-[1px] bg-neutral-200" /></div>}
    </div>
  );
}

const Field = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
  <div className="block"><Label className="label-mono mb-1.5 block">{label}</Label>{children}{hint && <span className="mt-1 block text-xs text-neutral-400">{hint}</span>}</div>
);

export function SettingsSheet({ open, meta, onChange, onClose }: { open: boolean; meta: Meta; onChange: (m: Meta) => void; onClose: () => void }) {
  const { categories } = useCategories();
  const [tag, setTag] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Meta>(k: K, v: Meta[K]) => onChange({ ...meta, [k]: v });
  const pickCover = (f?: File) => { if (!f) return; const r = new FileReader(); r.onload = () => set("cover", r.result as string); r.readAsDataURL(f); if (file.current) file.current.value = ""; };
  const addTag = () => { const t = tag.trim().toLowerCase(); if (t && !meta.tags.includes(t)) set("tags", [...meta.tags, t]); setTag(""); };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-[420px]">
        <SheetHeader className="border-b border-neutral-100 px-5 py-4">
          <SheetTitle className="font-display text-xl font-extrabold tracking-tight">Pengaturan</SheetTitle>
          <SheetDescription className="sr-only">Cover, slug, kategori, tag, template, dan SEO tulisan</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              <Field label="Cover">
                <button type="button" onClick={() => file.current?.click()} className="group relative grid aspect-[16/9] w-full place-items-center overflow-hidden rounded-md border border-dashed border-neutral-300 bg-neutral-50 text-sm text-neutral-500 hover:border-neutral-500">
                  {meta.cover ? <img src={meta.cover} alt="Cover" className="size-full object-cover" /> : <span className="flex items-center gap-2"><ImagePlus className="size-4" /> Unggah gambar cover</span>}
                </button>
                <input ref={file} type="file" accept="image/*" hidden onChange={(e) => pickCover(e.target.files?.[0])} />
                {meta.cover && <button type="button" onClick={() => set("cover", null)} className="mt-1.5 text-xs text-neutral-500 underline underline-offset-4">Hapus cover</button>}
              </Field>
              <Field label="Slug" hint="Alamat tulisan, mis. /tulisan/judul-kamu"><Input className="font-mono" value={meta.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))} placeholder="judul-kamu" /></Field>
              <Field label="Kategori">
                <Combobox value={meta.category} onValueChange={(v) => set("category", v)} placeholder="Pilih kategori" searchPlaceholder="Cari kategori…" emptyText="Kategori tidak ditemukan." options={categories.map((c) => ({ value: c.slug, label: c.name }))} />
              </Field>
              <Field label="Tag" hint="Tekan Enter untuk menambah">
                <div className="flex flex-wrap gap-1.5 rounded-md border border-neutral-200 p-2 focus-within:border-neutral-950">
                  {meta.tags.map((t) => <span key={t} className="inline-flex items-center gap-1 rounded-sm bg-neutral-100 px-2 py-0.5 text-sm">{t}<button type="button" aria-label={`Hapus ${t}`} onClick={() => set("tags", meta.tags.filter((x) => x !== t))}><X className="size-3" /></button></span>)}
                  <input value={tag} onChange={(e) => setTag(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } else if (e.key === "Backspace" && !tag) set("tags", meta.tags.slice(0, -1)); }} placeholder="tambah tag" className="min-w-[6rem] flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400" />
                </div>
              </Field>
              <fieldset>
                <legend className="label-mono mb-1.5">Template tampilan</legend>
                <div role="radiogroup" className="grid grid-cols-3 gap-2">
                  {templates.map((t) => (
                    <button key={t.id} role="radio" aria-checked={meta.template === t.id} type="button" onClick={() => set("template", t.id)}
                      className={cn("rounded-md border p-1.5 text-left transition-colors", meta.template === t.id ? "border-neutral-950 ring-1 ring-neutral-950" : "border-neutral-200 hover:border-neutral-400")}>
                      <Preview id={t.id} /><span className="mt-1.5 block px-0.5 text-xs font-medium">{t.name}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-neutral-400">{templates.find((t) => t.id === meta.template)?.note}</p>
              </fieldset>
              <Field label="Ringkasan"><Textarea className="!h-auto py-2" rows={3} value={meta.excerpt} onChange={(e) => set("excerpt", e.target.value)} placeholder="Satu-dua kalimat yang tampil di kartu artikel" /></Field>
              <div className="space-y-4 rounded-md bg-neutral-50 p-4">
                <div className="label-mono">SEO</div>
                <Field label="Judul SEO" hint={`${meta.seoTitle.length}/60 karakter`}><Input value={meta.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} /></Field>
                <Field label="Deskripsi SEO" hint={`${meta.seoDesc.length}/160 karakter`}><Textarea className="!h-auto py-2" rows={3} value={meta.seoDesc} onChange={(e) => set("seoDesc", e.target.value)} /></Field>
              </div>
            </div>
      </SheetContent>
    </Sheet>
  );
}
