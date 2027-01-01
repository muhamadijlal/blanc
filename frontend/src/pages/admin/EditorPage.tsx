import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
import { ArrowLeft, Eye, SettingsIcon } from "lucide-react";
import { toast } from "sonner";
import type { Article } from "@/data/articles";
import { createArticle, getAdmin, updateArticle } from "@/lib/blog";
import { useAsync } from "@/lib/useAsync";
import { slugify } from "@/lib/utils";
import { useSettings } from "@/lib/settings";
import { editorExtensions } from "@/components/editor/extensions";
import { SlashMenu } from "@/components/editor/SlashMenu";
import { BubbleToolbar } from "@/components/editor/BubbleToolbar";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { BadgeTools } from "@/components/editor/BadgeTools";
import { BlockTools } from "@/components/editor/BlockTools";
import { BlockHandle } from "@/components/editor/BlockHandle";
import { SettingsSheet, type Meta } from "@/components/editor/SettingsSheet";
import { PreviewOverlay } from "@/components/editor/PreviewOverlay";
import { PublishDialog } from "@/components/editor/PublishDialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Status = "draft" | "published" | "inactive";
const DRAFT_KEY = "blanc_draft";
/** batas maksimal judul (karakter) */
const TITLE_MAX = 100;
const statusLabel: Record<Status, string> = { draft: "Draft", published: "Published", inactive: "Nonaktif" };

const emptyMeta: Meta = { cover: null, slug: "", category: "", tags: [], template: "classic", excerpt: "", seoTitle: "", seoDesc: "" };
const starter: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

function loadDraft(): { title: string; content: JSONContent; meta: Meta; status: Status } | null {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null"); } catch { return null; }
}

/** hitung kata dari dokumen Tiptap (untuk perkiraan waktu baca) */
const countWords = (n: JSONContent): number =>
  (n.text ? (n.text.match(/\S+/g) ?? []).length : 0) + (n.content ?? []).reduce((s, c) => s + countWords(c), 0);

/** Memuat artikel dari server bila membuka /admin/artikel/:id/edit, lalu menampilkan editor. */
export function EditorPage() {
  const { id } = useParams();
  const { data, loading, error } = useAsync(() => (id ? getAdmin(id) : Promise.resolve(null)), [id]);
  if (id && loading) return <p className="grid min-h-screen place-items-center text-neutral-400" role="status">Memuat tulisan…</p>;
  if (id && !data) return (
    <div className="grid min-h-screen place-items-center px-5 text-center">
      <div><p className="text-neutral-500">{error?.message ?? "Tulisan tidak ditemukan."}</p><Link to="/admin/artikel" className="mt-4 inline-block underline underline-offset-4">Kembali ke daftar artikel</Link></div>
    </div>
  );
  return <Editor initial={data} />;
}

function Editor({ initial }: { initial: Article | null }) {
  // draf di browser hanya untuk tulisan baru yang belum pernah tersimpan di server
  const draft = useMemo(() => (initial ? null : loadDraft()), [initial]);
  const [title, setTitle] = useState(initial?.title ?? draft?.title ?? "");
  const [meta, setMeta] = useState<Meta>(initial ? { ...emptyMeta, slug: initial.slug, category: initial.category, tags: initial.tags, template: initial.template, excerpt: initial.excerpt, cover: initial.cover, seoTitle: initial.seoTitle, seoDesc: initial.seoDesc } : draft?.meta ?? emptyMeta);
  const [status, setStatus] = useState<Status>(initial?.status ?? draft?.status ?? "draft");
  const idRef = useRef<string | undefined>(initial?.id);
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  const startDoc: JSONContent | undefined = initial ? { type: "doc", content: initial.body.length ? initial.body : [{ type: "paragraph" }] } : draft?.content;
  const [saveState, setSaveState] = useState<"saved" | "dirty" | "saving">("saved");
  const saved = saveState === "saved";
  const [words, setWords] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [preview, setPreview] = useState(false);
  const [focus, setFocus] = useState(false);
  const [doc, setDoc] = useState<JSONContent>(startDoc ?? starter);

  const slashKey = useRef<(e: KeyboardEvent) => boolean>(() => false);
  const timer = useRef<number>(undefined);
  /** nilai terakhir yang sudah diproses; penanda "render pertama" tidak cukup karena StrictMode menjalankan effect dua kali */
  const seen = useRef({ title, meta, status });
  const { autosaveMs } = useSettings();
  const autosaveRef = useRef(autosaveMs);
  autosaveRef.current = autosaveMs; // ikut berubah bila pengaturan selesai dimuat
  const idle = useRef<number>(undefined);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const state = useRef({ title, meta, status });
  state.current = { title, meta, status };

  /**
   * Simpan ke server (buat baru atau ubah). Penyimpanan dijalankan berurutan supaya
   * dua autosave beruntun tidak membuat artikel ganda. Mengembalikan true bila berhasil.
   */
  const persist = useCallback((content: JSONContent, override?: { status?: Status }): Promise<boolean> => {
    const run = async (): Promise<boolean> => {
      const s = { ...state.current, ...override };
      if (!idRef.current) {
        try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...s, content })); } catch { /* abaikan: penyimpanan browser penuh */ }
      }
      if (!s.title.trim()) { setSaveState("saved"); return false; } // belum ada judul: server belum bisa menyimpan
      const input = {
        title: s.title.trim(),
        slug: s.meta.slug || undefined,
        excerpt: s.meta.excerpt,
        cover: s.meta.cover,
        seoTitle: s.meta.seoTitle,
        seoDesc: s.meta.seoDesc,
        category: s.meta.category || null,
        tags: s.meta.tags,
        status: s.status,
        template: s.meta.template,
        readMin: Math.max(1, Math.ceil(countWords(content) / 200)),
        body: content.content ?? [],
      };
      try {
        const saved = idRef.current ? await updateArticle(idRef.current, input) : await createArticle(input);
        if (!idRef.current) {
          idRef.current = saved.id;
          localStorage.removeItem(DRAFT_KEY);
          window.history.replaceState(null, "", `/admin/artikel/${saved.id}/edit`); // URL ikut berubah tanpa memuat ulang editor
        }
        setMeta((m) => (m.slug === saved.slug ? m : { ...m, slug: saved.slug }));
        setSaveState("saved");
        return true;
      } catch (e) {
        setSaveState("dirty");
        toast.error(e instanceof Error ? e.message : "Gagal menyimpan");
        return false;
      }
    };
    const result = saveQueue.current.then(run);
    saveQueue.current = result.catch(() => {});
    return result;
  }, []);

  const editor = useEditor({
    extensions: editorExtensions({
      onSlashKey: (e) => slashKey.current(e),
    }),
    content: startDoc ?? starter,
    autofocus: initial || draft ? false : "end",
    editorProps: { attributes: { spellcheck: "false", lang: "id", "aria-label": "Isi tulisan", role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor: ed }) => {
      setWords((ed.getText().trim().match(/\S+/g) ?? []).length);
      setSaveState("dirty");
      setFocus(true);
      clearTimeout(idle.current);
      idle.current = window.setTimeout(() => setFocus(false), 2500);
      clearTimeout(timer.current);
      if (autosaveRef.current <= 0) return;
      timer.current = window.setTimeout(() => { setSaveState("saving"); const j = ed.getJSON(); setDoc(j); setTimeout(() => persist(j), 500); }, autosaveRef.current);
    },
  });

  useEffect(() => { if (editor) setWords((editor.getText().trim().match(/\S+/g) ?? []).length); }, [editor]);
  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(idle.current); }, []);

  // simpan juga saat judul / pengaturan berubah
  useEffect(() => {
    if (!editor) return;
    const last = seen.current;
    if (last.title === title && last.meta === meta && last.status === status) return; // belum ada yang diubah
    seen.current = { title, meta, status };
    setSaveState("dirty");
    clearTimeout(timer.current);
    if (autosaveRef.current <= 0) return;
    timer.current = window.setTimeout(() => { setSaveState("saving"); setTimeout(() => persist(editor.getJSON()), 500); }, autosaveRef.current);
  }, [title, meta, status, editor, persist]);

  // jangan kehilangan tulisan saat tab ditutup sebelum 30 detik
  useEffect(() => {
    const h = () => { if (editor && state.current && !editor.isDestroyed && !idRef.current) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...state.current, content: editor.getJSON() })); } catch { /* abaikan */ } } };
    window.addEventListener("pagehide", h);
    return () => window.removeEventListener("pagehide", h);
  }, [editor]);

  // Tinggi kolom judul mengikuti isinya: saat dimuat, judul berubah, lebar layar berubah, atau font selesai dimuat.
  const fitTitle = useCallback(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);
  useLayoutEffect(fitTitle, [title, fitTitle]);
  useEffect(() => {
    void document.fonts.ready.then(fitTitle);
    window.addEventListener("resize", fitTitle);
    return () => window.removeEventListener("resize", fitTitle);
  }, [fitTitle]);

  // Slug terisi otomatis dari judul. Berhenti mengikuti judul bila slug diubah manual,
  // atau bila tulisan sudah terbit (mengubah slug akan memutus tautan yang sudah beredar).
  const slugManual = useRef(initial?.status === "published");
  const slugTitle = useRef(title); // slug hanya dihitung ulang bila judul benar-benar diubah, bukan saat halaman dimuat
  useEffect(() => {
    if (slugTitle.current === title) return;
    slugTitle.current = title;
    if (!slugManual.current) setMeta((m) => (m.slug === slugify(title) ? m : { ...m, slug: slugify(title) }));
  }, [title]);
  const changeMeta = (m: Meta) => {
    if (m.slug !== state.current.meta.slug) slugManual.current = m.slug !== "";
    setMeta(m);
  };

  const saveNow = useCallback(async () => {
    if (!editor) return;
    if (!state.current.title.trim()) { toast.error("Beri judul dulu ya."); titleRef.current?.focus(); return; }
    clearTimeout(timer.current);
    setSaveState("saving");
    if (await persist(editor.getJSON())) toast.success("Tersimpan");
  }, [editor, persist]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); saveNow(); }
      else if (mod && e.key.toLowerCase() === "k" && editor?.isFocused) { e.preventDefault(); window.dispatchEvent(new Event("blanc:link")); }
      else if (mod && !e.altKey && ["z", "y"].includes(e.key.toLowerCase())) {
        // Di dalam editor dan kolom isian, undo/redo sudah ditangani sendiri. Ini untuk saat fokus ada di luar, mis. setelah klik tombol.
        const el = e.target as HTMLElement;
        if (!editor || e.defaultPrevented || el.isContentEditable || el.closest("input, textarea, select") || document.querySelector("[role=dialog]")) return;
        e.preventDefault();
        const redo = e.key.toLowerCase() === "y" || e.shiftKey;
        if (redo) editor.chain().focus().redo().run(); else editor.chain().focus().undo().run();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [editor, saveNow]);

  // Klik "Terbitkan" membuka dialog konfirmasi (sekalian isi thumbnail); penerbitan sebenarnya di confirmPublish.
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publish = () => {
    if (!title.trim() || !editor) { toast.error("Beri judul dulu ya."); titleRef.current?.focus(); return; }
    setConfirmOpen(true);
  };
  const confirmPublish = async () => {
    if (!editor) return;
    setPublishing(true);
    clearTimeout(timer.current);
    setSaveState("saving");
    setStatus("published");
    const ok = await persist(editor.getJSON(), { status: "published" });
    setPublishing(false);
    if (ok) { setConfirmOpen(false); toast.success("Tulisan diterbitkan", { description: "Sudah bisa dibaca di Blanc." }); }
    else setStatus("draft");
  };

  const [previewKey, setPreviewKey] = useState(0);
  const openPreview = () => { if (editor) setDoc(editor.getJSON()); setPreviewKey((k) => k + 1); setPreview(true); };

  return (
    <div className={`min-h-screen bg-white ${focus ? "editor-focus" : ""}`} onMouseMove={() => focus && setFocus(false)}>
      {editor && <EditorToolbar editor={editor} saveState={saveState} words={words} onPreview={openPreview} onSettings={() => setSheet(true)} onPublish={publish} status={<Select value={status} onValueChange={(v) => (v === "published" && status !== "published" ? publish() : setStatus(v as Status))}>
            <SelectTrigger aria-label="Status" className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent><SelectGroup>{(Object.keys(statusLabel) as Status[]).map((k) => <SelectItem key={k} value={k}>{statusLabel[k]}</SelectItem>)}</SelectGroup></SelectContent>
          </Select>} />}

      <main className="mx-auto w-full max-w-[720px] px-5 pb-40 pt-12 md:px-6 md:pt-20">
        <textarea ref={titleRef} value={title} rows={1} maxLength={TITLE_MAX} onChange={(e) => { setTitle(e.target.value.replace(/\n/g, " ").slice(0, TITLE_MAX)); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); editor?.commands.focus("start"); } }}
          placeholder="Untitled" spellCheck={false} lang="id" aria-label="Judul tulisan" translate="no"
          className="display block w-full resize-none overflow-hidden bg-transparent text-[2.6rem] outline-none placeholder:text-neutral-300 md:text-6xl" />
        {title.length >= TITLE_MAX * 0.8 && <p className={`mt-2 text-right font-mono text-xs ${title.length >= TITLE_MAX ? "text-red-600" : "text-neutral-400"}`} aria-live="polite">{title.length}/{TITLE_MAX}</p>}
        <div className="mt-6"><EditorContent editor={editor} /></div>
        <button type="button" aria-label="Klik area kosong untuk menulis di akhir" className="block h-40 w-full cursor-text" tabIndex={-1} onClick={() => editor?.chain().focus("end").run()} />
      </main>

      {editor && (
        <>
          <BubbleToolbar editor={editor} />
          <SlashMenu editor={editor} keyRef={slashKey} />
          <BlockHandle editor={editor} />
          <BlockTools editor={editor} />
          <BadgeTools editor={editor} />
        </>
      )}
      <PublishDialog open={confirmOpen} meta={meta} hasBody={words > 0} busy={publishing} onChange={setMeta} onConfirm={confirmPublish} onClose={() => setConfirmOpen(false)} />
      <SettingsSheet open={sheet} meta={meta} onChange={changeMeta} onClose={() => setSheet(false)} />
      <PreviewOverlay key={previewKey} open={preview} title={title} meta={meta} content={doc} onClose={() => setPreview(false)} />
    </div>
  );
}
