import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import type { Editor } from "@tiptap/core";
import { CellSelection } from "@tiptap/pm/tables";
import { Bold, Check, Code, Heading1, Heading2, Heading3, Highlighter, Italic, Link2, Quote, Strikethrough, Tag, Underline, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Pos { left: number; top: number }

/** Toolbar melayang saat teks diseleksi */
export function BubbleToolbar({ editor }: { editor: Editor }) {
  const [pos, setPos] = useState<Pos | null>(null);
  const [, force] = useState(0);
  const [linkMode, setLinkMode] = useState(false);
  const [url, setUrl] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const upd = () => {
      force((n) => n + 1);
      const { from, to, empty } = editor.state.selection;
      const sel = editor.state.selection as unknown as { node?: unknown };
      if (empty || sel.node || editor.state.selection instanceof CellSelection || !editor.isEditable || !editor.view.hasFocus() && !linkMode) { if (!linkMode) setPos(null); return; }
      const a = editor.view.coordsAtPos(from), b = editor.view.coordsAtPos(to);
      setPos({ left: (a.left + b.right) / 2, top: Math.min(a.top, b.top) });
    };
    editor.on("transaction", upd);
    editor.on("blur", upd);
    return () => { editor.off("transaction", upd); editor.off("blur", upd); };
  }, [editor, linkMode]);

  useEffect(() => { if (linkMode) inputRef.current?.focus(); }, [linkMode]);

  // Ctrl/Cmd+K membuka input tautan
  useEffect(() => {
    const open = () => { if (!editor.state.selection.empty) { setUrl(editor.getAttributes("link").href ?? ""); setLinkMode(true); } };
    window.addEventListener("blanc:link", open);
    return () => window.removeEventListener("blanc:link", open);
  }, [editor]);

  const applyLink = () => {
    const href = url.trim();
    const c = editor.chain().focus().extendMarkRange("link");
    (href ? c.setLink({ href: /^https?:\/\//.test(href) ? href : `https://${href}` }) : c.unsetLink()).run();
    setLinkMode(false); setUrl("");
  };

  const W = linkMode ? 320 : 414;
  const left = pos ? Math.max(W / 2 + 8, Math.min(pos.left, window.innerWidth - W / 2 - 8)) : 0;
  const flip = pos ? pos.top < 70 : false;

  const Btn = ({ on, label, active, children }: { on: () => void; label: string; active?: boolean; children: React.ReactNode }) => (
    <button type="button" aria-label={label} title={label} aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={on}
      className={cn("grid size-8 place-items-center rounded-sm transition-colors", active ? "bg-white text-neutral-950" : "text-neutral-200 hover:bg-white/15")}>{children}</button>
  );
  const c = () => editor.chain().focus();
  const Sep = () => <span className="mx-0.5 h-5 w-px bg-white/20" />;

  return createPortal(
    <AnimatePresence>
      {pos && (
        <motion.div key="bubble" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.15 }}
          style={{ position: "fixed", left, top: flip ? pos.top + 34 : pos.top - 8, x: "-50%", y: flip ? 0 : "-100%" }}
          className="z-50 flex items-center gap-0.5 rounded-md bg-neutral-950 p-1 shadow-[0_8px_24px_-6px_rgba(0,0,0,.35)]" role="toolbar" aria-label="Format teks">
          {linkMode ? (
            <form className="flex items-center gap-1 px-1" onSubmit={(e) => { e.preventDefault(); applyLink(); }}>
              <input ref={inputRef} value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") { setLinkMode(false); editor.commands.focus(); } }} placeholder="Tempel tautan lalu Enter" aria-label="URL tautan"
                className="h-8 w-60 bg-transparent px-2 text-sm text-white outline-none placeholder:text-neutral-400" />
              <button type="submit" aria-label="Terapkan" className="grid size-8 place-items-center rounded-sm text-white hover:bg-white/15"><Check className="size-4" /></button>
              <button type="button" aria-label="Batal" onClick={() => { setLinkMode(false); editor.commands.focus(); }} className="grid size-8 place-items-center rounded-sm text-neutral-300 hover:bg-white/15"><X className="size-4" /></button>
            </form>
          ) : (
            <>
              <Btn label="Tebal (Ctrl+B)" active={editor.isActive("bold")} on={() => c().toggleBold().run()}><Bold className="size-4" /></Btn>
              <Btn label="Miring (Ctrl+I)" active={editor.isActive("italic")} on={() => c().toggleItalic().run()}><Italic className="size-4" /></Btn>
              <Btn label="Garis bawah (Ctrl+U)" active={editor.isActive("underline")} on={() => c().toggleUnderline().run()}><Underline className="size-4" /></Btn>
              <Btn label="Coret" active={editor.isActive("strike")} on={() => c().toggleStrike().run()}><Strikethrough className="size-4" /></Btn>
              <Sep />
              <Btn label="Tautan (Ctrl+K)" active={editor.isActive("link")} on={() => { setUrl(editor.getAttributes("link").href ?? ""); setLinkMode(true); }}><Link2 className="size-4" /></Btn>
              <Btn label="Kode" active={editor.isActive("code")} on={() => c().toggleCode().run()}><Code className="size-4" /></Btn>
              <Btn label="Sorot" active={editor.isActive("highlight")} on={() => c().toggleHighlight().run()}><Highlighter className="size-4" /></Btn>
              <Btn label="Badge berwarna" active={editor.isActive("badge")} on={() => c().toggleBadge().run()}><Tag className="size-4" /></Btn>
              <Sep />
              <Btn label="Judul 1" active={editor.isActive("heading", { level: 1 })} on={() => c().toggleHeading({ level: 1 }).run()}><Heading1 className="size-4" /></Btn>
              <Btn label="Judul 2" active={editor.isActive("heading", { level: 2 })} on={() => c().toggleHeading({ level: 2 }).run()}><Heading2 className="size-4" /></Btn>
              <Btn label="Judul 3" active={editor.isActive("heading", { level: 3 })} on={() => c().toggleHeading({ level: 3 }).run()}><Heading3 className="size-4" /></Btn>
              <Btn label="Kutipan" active={editor.isActive("blockquote")} on={() => c().toggleBlockquote().run()}><Quote className="size-4" /></Btn>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
