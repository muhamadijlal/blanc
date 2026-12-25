import { useEffect, useRef, useState } from "react";
import { autosaveOptions, loadSettings, saveSettings, useSettings } from "@/lib/settings";
import { refreshAuthor, useAuthor } from "@/lib/author";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { createCategory, deleteCategory, updateCategory } from "@/lib/blog";
import { useCategories } from "@/lib/categories";
import { useAds } from "@/lib/ads";
import { assetUrl, uploadImage } from "@/lib/blog";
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

/** Simpan ke server dan beri tahu hasilnya lewat toast. */
async function save(patch: Parameters<typeof saveSettings>[0], success: string) {
  try { await saveSettings(patch); toast.success(success); return true; }
  catch (e) { toast.error(e instanceof Error ? e.message : "Gagal menyimpan pengaturan"); return false; }
}

/** Satu slot iklan: nyalakan/matikan, gambar banner, dan link tujuan. */
function AdRow({ ad }: { ad: ReturnType<typeof useAds>[number] }) {
  const input = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState(ad.link ?? "");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setLink(ad.link ?? ""); }, [ad.link]);

  const saveCreative = async (c: { image?: string; link?: string }, success: string) => {
    setBusy(true);
    await save({ adCreatives: { [ad.id]: c } }, success);
    setBusy(false);
  };
  const pick = async (file?: File) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) { toast.error("Pilih gambar maksimal 5 MB"); return; }
    setBusy(true);
    try { await save({ adCreatives: { [ad.id]: { image: await uploadImage(file) } } }, "Gambar iklan disimpan"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Gagal mengunggah gambar"); }
    finally { setBusy(false); }
  };
  const linkChanged = link.trim() !== (ad.link ?? "");

  return (
    <li className="border-b border-neutral-100 px-4 py-4 last:border-0 sm:px-6">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1"><div className="font-medium">{ad.name}</div><div className="font-mono text-xs text-neutral-500">{ad.size}</div></div>
        <span className="label-mono hidden sm:block">{ad.active ? "Aktif" : "Nonaktif"}</span>
        <Switch checked={ad.active} label={`Slot ${ad.name}`} onChange={(v) => void save({ ads: { [ad.id]: v } }, v ? "Slot diaktifkan" : "Slot dinonaktifkan")} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[160px_1fr] sm:items-start">
        <div className="grid aspect-[16/6] place-items-center overflow-hidden rounded-sm border border-dashed border-neutral-300 bg-neutral-50 text-xs text-neutral-400">
          {ad.image ? <img src={assetUrl(ad.image)} alt="Gambar iklan" className="size-full object-contain" /> : "Belum ada gambar"}
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>{ad.image ? "Ganti gambar" : "Unggah gambar"}</Button>
            {ad.image && <button type="button" disabled={busy} onClick={() => void saveCreative({ image: "" }, "Gambar iklan dihapus")} className="text-xs text-neutral-500 underline underline-offset-4">Hapus gambar</button>}
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => void pick(e.target.files?.[0])} />
          </div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void saveCreative({ link: link.trim() }, "Link iklan disimpan"); }}>
            <Input type="url" aria-label={`Link tujuan ${ad.name}`} placeholder="https://contoh.com (dibuka di tab baru)" value={link} onChange={(e) => setLink(e.target.value)} />
            <Button size="sm" disabled={busy || !linkChanged}>Simpan</Button>
          </form>
        </div>
      </div>
    </li>
  );
}

export function Ads() {
  const ads = useAds();
  return (
    <>
      <PageHead title="Iklan" desc="Atur slot iklan: unggah banner dan link tujuannya. Slot yang belum diisi tidak tampil ke pembaca." />
      <ul className="overflow-hidden rounded-md border border-neutral-200 bg-white">
        {ads.map((ad) => <AdRow key={ad.id} ad={ad} />)}
      </ul>
    </>
  );
}

export function SettingsPage() {
  const settings = useSettings();
  const author = useAuthor();
  const [form, setForm] = useState({ siteName: "", tagline: "", authorName: "", github: "", avatar: "", authorRole: "", authorBio: "", seoDescription: "" });
  const [uploading, setUploading] = useState(false);
  const avatarInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // Isi formulir SEKALI dengan nilai dari database. Jangan diisi ulang setiap settings berubah,
  // supaya ketikan yang belum disimpan tidak tertimpa.
  const [ready, setReady] = useState(false);
  const filled = useRef(false);
  useEffect(() => { void loadSettings().then(() => setReady(true)); }, []);
  useEffect(() => {
    if (!ready || !author || filled.current) return;
    filled.current = true;
    setForm({ siteName: settings.siteName, tagline: settings.tagline, authorName: author.name, github: author.github ?? "", avatar: author.avatar ?? "", authorRole: settings.authorRole, authorBio: settings.authorBio, seoDescription: settings.seoDescription });
  }, [ready, settings, author]);

  const pickAvatar = async (file?: File) => {
    if (avatarInput.current) avatarInput.current.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) { toast.error("Pilih gambar maksimal 5 MB"); return; }
    setUploading(true);
    try {
      const url = await uploadImage(file);
      if (await save({ avatar: url }, "Foto profil diperbarui")) { setForm((f) => ({ ...f, avatar: url })); refreshAuthor(); }
    } catch (e) { toast.error(e instanceof Error ? e.message : "Gagal mengunggah foto"); }
    finally { setUploading(false); }
  };

  const removeAvatar = async () => {
    if (await save({ avatar: "" }, "Foto profil dihapus")) { setForm((f) => ({ ...f, avatar: "" })); refreshAuthor(); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (await save(form, "Pengaturan disimpan")) refreshAuthor();
    setBusy(false);
  };

  return (
    <>
      <PageHead title="Pengaturan" desc="Identitas dan SEO blog." />
      <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-md border border-neutral-200 bg-white p-4 sm:p-6">
        <div><label htmlFor="s-name" className="mb-1.5 block text-sm font-medium">Nama blog</label><Input id="s-name" value={form.siteName} onChange={set("siteName")} required /></div>
        <div><label htmlFor="s-tag" className="mb-1.5 block text-sm font-medium">Tagline</label><Input id="s-tag" value={form.tagline} onChange={set("tagline")} /></div>
        <div>
          <span className="mb-1.5 block text-sm font-medium">Foto profil penulis</span>
          <div className="flex items-center gap-4">
            <div className="size-20 shrink-0 overflow-hidden rounded-full bg-neutral-100">
              {form.avatar ? <img src={assetUrl(form.avatar)} alt="Foto profil" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-xs text-neutral-400">Belum ada</div>}
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <Button type="button" variant="outline" disabled={uploading} onClick={() => avatarInput.current?.click()}>{uploading ? "Mengunggah…" : form.avatar ? "Ganti foto" : "Unggah foto"}</Button>
              {form.avatar && <button type="button" onClick={() => void removeAvatar()} className="text-xs text-neutral-500 underline underline-offset-4">Hapus foto</button>}
            </div>
            <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => void pickAvatar(e.target.files?.[0])} />
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">Tampil di halaman Tentang dan kartu penulis. Maksimal 5 MB. Foto langsung tersimpan begitu dipilih.</p>
        </div>
        <div><label htmlFor="s-author" className="mb-1.5 block text-sm font-medium">Nama penulis</label><Input id="s-author" value={form.authorName} onChange={set("authorName")} required /></div>
        <div><label htmlFor="s-role" className="mb-1.5 block text-sm font-medium">Keterangan penulis</label><Input id="s-role" value={form.authorRole} onChange={set("authorRole")} placeholder="Fullstack Web Developer" required /><p className="mt-1.5 text-xs text-neutral-500">Tampil di bawah nama penulis di kartu penulis.</p></div>
        <div><label htmlFor="s-gh" className="mb-1.5 block text-sm font-medium">Username GitHub</label><Input id="s-gh" className="font-mono" value={form.github} onChange={set("github")} placeholder="muhamadijlal" /><p className="mt-1.5 text-xs text-neutral-500">Nama penulis di blog akan tertaut ke github.com/username ini.</p></div>
        <div><label htmlFor="s-bio" className="mb-1.5 block text-sm font-medium">Bio penulis</label><Textarea id="s-bio" className="h-24 py-2" value={form.authorBio} onChange={set("authorBio")} /></div>
        <div><label htmlFor="s-seo" className="mb-1.5 block text-sm font-medium">Deskripsi SEO</label><Textarea id="s-seo" className="h-20 py-2" value={form.seoDescription} onChange={set("seoDescription")} /></div>
        <Button disabled={busy || !author}>{busy ? "Menyimpan…" : "Simpan"}</Button>
      </form>
      <EditorSettings />
    </>
  );
}

function EditorSettings() {
  const { autosaveMs } = useSettings();
  return (
    <section className="mt-6 max-w-2xl rounded-md border border-neutral-200 bg-white p-4 sm:p-6" aria-labelledby="set-editor">
      <h2 id="set-editor" className="font-semibold">Editor</h2>
      <div className="mt-4 flex flex-col gap-1.5">
        <Label htmlFor="autosave">Simpan otomatis</Label>
        <Select value={String(autosaveMs)} onValueChange={(v) => void save({ autosaveMs: Number(v) }, v === "0" ? "Simpan otomatis dimatikan" : "Waktu simpan otomatis diperbarui")}>
          <SelectTrigger id="autosave" className="w-full sm:w-72"><SelectValue /></SelectTrigger>
          <SelectContent><SelectGroup>{autosaveOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectGroup></SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">Tulisan disimpan setelah kamu berhenti mengetik selama waktu ini. Ctrl/Cmd+S selalu menyimpan langsung.</p>
      </div>
    </section>
  );
}
