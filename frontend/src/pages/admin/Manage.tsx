import { useState } from "react";
import { autosaveOptions, getAutosaveMs, setAutosaveMs } from "@/lib/settings";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { createCategory, deleteCategory, updateCategory } from "@/lib/blog";
import { useCategories } from "@/lib/categories";
import { loadAds, saveAds } from "@/lib/ads";
import { PageHead, Switch } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function Categories() {
  const { categories: rows, reload } = useCategories();
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");

  /** jalankan aksi ke API, lalu muat ulang daftar kategori */
  const run = async (action: () => Promise<unknown>, success: string) => {
    try { await action(); await reload(); toast.success(success); return true; }
    catch (e) { toast.error(e instanceof Error ? e.message : "Terjadi kesalahan"); return false; }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (await run(() => createCategory(name.trim()), "Kategori ditambahkan")) setName("");
  };
  return (
    <>
      <PageHead title="Kategori" desc="Kelompokkan tulisan kamu." />
      <form onSubmit={add} className="mb-4 flex gap-2 sm:max-w-md">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama kategori baru" aria-label="Nama kategori baru" />
        <Button className="shrink-0"><Plus className="size-4" /> Tambah</Button>
      </form>
      {rows.length === 0 && <p className="rounded-md border border-dashed border-neutral-300 bg-white px-6 py-10 text-center text-neutral-500">Belum ada kategori.</p>}
      <ul className="overflow-hidden rounded-md border border-neutral-200 bg-white empty:hidden">
        {rows.map((c) => (
          <li key={c.id} className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3 last:border-0">
            {editing === c.id ? (
              <>
                <Input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} className="h-9 flex-1" aria-label="Ubah nama" />
                <Button variant="ghost" size="icon-sm" aria-label="Simpan" onClick={async () => { if (draft.trim() && await run(() => updateCategory(c.id, draft.trim()), "Kategori diperbarui")) setEditing(null); }}><Check className="size-4" /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Batal" onClick={() => setEditing(null)}><X className="size-4" /></Button>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1"><div className="font-medium">{c.name}</div><div className="font-mono text-xs text-neutral-500">/kategori/{c.slug}</div></div>
                <Button variant="ghost" size="icon-sm" aria-label={`Ubah ${c.name}`} onClick={() => { setEditing(c.id); setDraft(c.name); }}><Pencil className="size-4" /></Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${c.name}`} onClick={() => run(() => deleteCategory(c.id), "Kategori dihapus")}><Trash2 className="size-4" /></Button>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function Ads() {
  const [ads, setAds] = useState(loadAds);
  return (
    <>
      <PageHead title="Iklan" desc="Atur slot iklan yang tampil di blog." />
      <ul className="overflow-hidden rounded-md border border-neutral-200 bg-white">
        {ads.map((a) => (
          <li key={a.id} className="flex items-center gap-4 border-b border-neutral-100 px-4 py-4 last:border-0 sm:px-6">
            <div className="min-w-0 flex-1"><div className="font-medium">{a.name}</div><div className="font-mono text-xs text-neutral-500">{a.size}</div></div>
            <span className="label-mono hidden sm:block">{a.active ? "Aktif" : "Nonaktif"}</span>
            <Switch checked={a.active} label={`Slot ${a.name}`} onChange={(v) => { setAds((l) => { const n = l.map((x) => (x.id === a.id ? { ...x, active: v } : x)); saveAds(n); return n; }); toast(v ? "Slot diaktifkan" : "Slot dinonaktifkan"); }} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function SettingsPage() {
  return (
    <>
      <PageHead title="Pengaturan" desc="Identitas dan SEO blog." />
      <form onSubmit={(e) => { e.preventDefault(); toast.success("Pengaturan disimpan"); }} className="max-w-2xl space-y-5 rounded-md border border-neutral-200 bg-white p-4 sm:p-6">
        {[["Nama blog", "Blanc"], ["Tagline", "Tulisan di atas kanvas putih."], ["Nama penulis", "Muhammad"]].map(([l, v]) => (
          <div key={l}><label className="mb-1.5 block text-sm font-medium">{l}</label><Input defaultValue={v} /></div>
        ))}
        <div><label className="mb-1.5 block text-sm font-medium">Bio penulis</label><Textarea className="h-24 py-2" defaultValue="Menulis apa pun yang sedang berputar di kepala." /></div>
        <div><label className="mb-1.5 block text-sm font-medium">Deskripsi SEO</label><Textarea className="h-20 py-2" defaultValue="Blanc: blog pribadi, tulisan di atas kanvas putih." /></div>
        <Button >Simpan</Button>
      </form>
      <EditorSettings />
    </>
  );
}

function EditorSettings() {
  const [ms, setMs] = useState(String(getAutosaveMs()));
  return (
    <section className="mt-6 max-w-2xl rounded-md border border-neutral-200 bg-white p-4 sm:p-6" aria-labelledby="set-editor">
      <h2 id="set-editor" className="font-semibold">Editor</h2>
      <div className="mt-4 flex flex-col gap-1.5">
        <Label htmlFor="autosave">Simpan otomatis</Label>
        <Select value={ms} onValueChange={(v) => { setMs(v); setAutosaveMs(Number(v)); toast.success(v === "0" ? "Simpan otomatis dimatikan" : "Waktu simpan otomatis diperbarui"); }}>
          <SelectTrigger id="autosave" className="w-full sm:w-72"><SelectValue /></SelectTrigger>
          <SelectContent><SelectGroup>{autosaveOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectGroup></SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">Tulisan disimpan setelah kamu berhenti mengetik selama waktu ini. Berlaku saat editor dibuka berikutnya. Ctrl/Cmd+S selalu menyimpan langsung.</p>
      </div>
    </section>
  );
}
