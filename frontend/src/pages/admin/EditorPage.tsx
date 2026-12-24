import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
import { ArrowLeft, Eye, SettingsIcon } from "lucide-react";
import { toast } from "sonner";
import { isAuthed } from "@/layouts/AdminLayout";
import { slugify } from "@/lib/utils";
import { getAutosaveMs } from "@/lib/settings";
import { editorExtensions } from "@/components/editor/extensions";
import { SlashMenu } from "@/components/editor/SlashMenu";
import { BubbleToolbar } from "@/components/editor/BubbleToolbar";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { BlockHandle } from "@/components/editor/BlockHandle";
import { SettingsSheet, type Meta } from "@/components/editor/SettingsSheet";
import { PreviewOverlay } from "@/components/editor/PreviewOverlay";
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

export function EditorPage() {
  if (!isAuthed()) return <Navigate to="/admin/login" replace />;
  return <Editor />;
}

function Editor() {
  const draft = useMemo(loadDraft, []);
  const [title, setTitle] = useState(draft?.title ?? "");
  const [meta, setMeta] = useState<Meta>(draft?.meta ?? emptyMeta);
  const [status, setStatus] = useState<Status>(draft?.status ?? "draft");
  const [saveState, setSaveState] = useState<"saved" | "dirty" | "saving">("saved");
  const saved = saveState === "saved";
  const [words, setWords] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [preview, setPreview] = useState(false);
  const [focus, setFocus] = useState(false);
  const [doc, setDoc] = useState<JSONContent>(draft?.content ?? starter);

  const slashKey = useRef<(e: KeyboardEvent) => boolean>(() => false);
  const timer = useRef<number>(undefined);
  const first = useRef(true);
  const autosaveRef = useRef(getAutosaveMs());
  const idle = useRef<number>(undefined);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const state = useRef({ title, meta, status });
  state.current = { title, meta, status };

  const persist = useCallback((content: JSONContent) => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...state.current, content }));
      setSaveState("saved");
    } catch {
      // penyimpanan browser penuh (gambar besar): jangan biarkan draf lama yang basi tersisa
      localStorage.removeItem(DRAFT_KEY);
      toast.error("Draf terlalu besar untuk disimpan otomatis di browser.");
    }
  }, []);

  const editor = useEditor({
    extensions: editorExtensions({
      onSlashKey: (e) => slashKey.current(e),
    }),
    content: draft?.content ?? starter,
    autofocus: draft ? false : "end",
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
    if (first.current) { first.current = false; return; }
    setSaveState("dirty");
    clearTimeout(timer.current);
    if (autosaveRef.current <= 0) return;
    timer.current = window.setTimeout(() => { setSaveState("saving"); setTimeout(() => persist(editor.getJSON()), 500); }, autosaveRef.current);
  }, [title, meta, status, editor, persist]);

  // jangan kehilangan tulisan saat tab ditutup sebelum 30 detik
  useEffect(() => {
    const h = () => { if (editor && state.current && !editor.isDestroyed) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...state.current, content: editor.getJSON() })); } catch { /* abaikan */ } } };
    window.addEventListener("pagehide", h);
    return () => window.removeEventListener("pagehide", h);
  }, [editor]);

  // auto-slug dari judul selama slug belum diisi manual
  useEffect(() => { setMeta((m) => (m.slug && m.slug !== slugify(title.slice(0, -1)) && m.slug !== slugify(title) ? m : { ...m, slug: slugify(title) })); }, [title]);

  const saveNow = useCallback(() => {
    if (!editor) return;
    clearTimeout(timer.current);
    persist(editor.getJSON());
    toast.success("Tersimpan");
  }, [editor, persist]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); saveNow(); }
      else if (mod && e.key.toLowerCase() === "k" && editor?.isFocused) { e.preventDefault(); window.dispatchEvent(new Event("blanc:link")); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [editor, saveNow]);

  const publish = () => {
    if (!title.trim()) { toast.error("Beri judul dulu ya."); titleRef.current?.focus(); return; }
    setStatus("published");
    toast.success("Tulisan diterbitkan", { description: "Sudah bisa dibaca di Blanc." });
  };

  const [previewKey, setPreviewKey] = useState(0);
  const openPreview = () => { if (editor) setDoc(editor.getJSON()); setPreviewKey((k) => k + 1); setPreview(true); };

  return (
    <div className={`min-h-screen bg-white ${focus ? "editor-focus" : ""}`} onMouseMove={() => focus && setFocus(false)}>
      {editor && <EditorToolbar editor={editor} saveState={saveState} words={words} onPreview={openPreview} onSettings={() => setSheet(true)} onPublish={publish} status={<Select value={status} onValueChange={(v) => setStatus(v as Status)}>
            <SelectTrigger aria-label="Status" className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent><SelectGroup>{(Object.keys(statusLabel) as Status[]).map((k) => <SelectItem key={k} value={k}>{statusLabel[k]}</SelectItem>)}</SelectGroup></SelectContent>
          </Select>} />}

      <main className="mx-auto w-full max-w-[720px] px-5 pb-40 pt-12 md:px-6 md:pt-20">
        <textarea ref={titleRef} value={title} rows={1} maxLength={TITLE_MAX} onChange={(e) => { setTitle(e.target.value.replace(/\n/g, " ").slice(0, TITLE_MAX)); e.target.style.height = "auto"; e.target.style.height = `${e.target.scrollHeight}px`; }}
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
        </>
      )}
      <SettingsSheet open={sheet} meta={meta} onChange={setMeta} onClose={() => setSheet(false)} />
      <PreviewOverlay key={previewKey} open={preview} title={title} meta={meta} content={doc} onClose={() => setPreview(false)} />
    </div>
  );
}
