import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { NodeSelection } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/core";
import { ArrowDown, ArrowUp, Copy, GripVertical, Plus, Trash2 } from "lucide-react";

interface Target { pos: number; top: number; left: number; height: number }

/** Handle per blok: "+" menyisipkan blok, ⋮⋮ untuk seret dan menu (pindah, duplikat, hapus) */
export function BlockHandle({ editor }: { editor: Editor }) {
  const [t, setT] = useState<Target | null>(null);
  const [menu, setMenu] = useState(false);
  const lock = useRef(false);
  const timer = useRef<number>(undefined);
  const hideLater = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => { if (!lock.current) setT(null); }, 350); };
  const keep = () => { clearTimeout(timer.current); };

  useEffect(() => {
    const dom = editor.view.dom as HTMLElement;
    const move = (e: MouseEvent) => {
      keep();
      if (lock.current) return;
      const hit = editor.view.posAtCoords({ left: Math.max(e.clientX, dom.getBoundingClientRect().left + 4), top: e.clientY });
      if (!hit) return;
      const $p = editor.state.doc.resolve(hit.pos);
      if ($p.depth < 1 && !$p.nodeAfter) return;
      const pos = $p.depth >= 1 ? $p.before(1) : hit.pos;
      const el = editor.view.nodeDOM(pos) as HTMLElement | null;
      if (!el || !(el instanceof HTMLElement)) return;
      const r = el.getBoundingClientRect();
      const d = dom.getBoundingClientRect();
      setT({ pos, top: r.top, left: d.left, height: r.height });
    };
    const leave = (e: MouseEvent) => { if (!(e.relatedTarget as HTMLElement | null)?.closest?.("[data-handle]")) hideLater(); };
    dom.addEventListener("mousemove", move);
    dom.addEventListener("mouseleave", leave);
    const hide = () => { if (!lock.current) setT(null); };
    editor.on("update", hide);
    return () => { dom.removeEventListener("mousemove", move); dom.removeEventListener("mouseleave", leave); editor.off("update", hide); };
  }, [editor]);

  useEffect(() => {
    if (!menu) return;
    const close = () => { setMenu(false); lock.current = false; };
    const id = setTimeout(() => window.addEventListener("mousedown", close, { once: true }), 0);
    return () => { clearTimeout(id); window.removeEventListener("mousedown", close); };
  }, [menu]);

  if (!t) return null;
  const node = editor.state.doc.nodeAt(t.pos);
  if (!node) return null;
  const size = node.nodeSize;
  const index = (() => { let i = 0, p = 0; editor.state.doc.forEach((_, o, idx) => { if (o === t.pos) { i = idx; p = o; } }); void p; return i; })();
  const last = editor.state.doc.childCount - 1;

  const insertBelow = () => {
    const at = t.pos + size;
    editor.chain().focus().insertContentAt(at, { type: "paragraph", content: [{ type: "text", text: "/" }] }).setTextSelection(at + 2).run();
  };
  const select = () => {
    const tr = editor.state.tr.setSelection(NodeSelection.create(editor.state.doc, t.pos));
    editor.view.dispatch(tr);
  };
  const dragStart = (e: React.DragEvent) => {
    const sel = NodeSelection.create(editor.state.doc, t.pos);
    editor.view.dispatch(editor.state.tr.setSelection(sel));
    editor.view.dragging = { slice: sel.content(), move: true };
    const el = editor.view.nodeDOM(t.pos) as HTMLElement;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", " ");
    if (el) e.dataTransfer.setDragImage(el, 0, 0);
    lock.current = true;
  };
  const swap = (dir: -1 | 1) => {
    const { doc } = editor.state;
    const a = doc.child(index), b = doc.child(index + dir);
    const start = dir === -1 ? t.pos - b.nodeSize : t.pos;
    const first = dir === -1 ? a : a, second = b;
    const tr = editor.state.tr;
    tr.replaceWith(start, start + a.nodeSize + b.nodeSize, dir === -1 ? [first, second] : [second, first]);
    editor.view.dispatch(tr);
    setMenu(false); lock.current = false;
  };
  const duplicate = () => { editor.chain().insertContentAt(t.pos + size, node.toJSON()).run(); setMenu(false); lock.current = false; };
  const remove = () => { editor.view.dispatch(editor.state.tr.delete(t.pos, t.pos + size)); setMenu(false); lock.current = false; setT(null); };

  const left = Math.max(4, t.left - 64);
  return createPortal(
    <div data-handle style={{ position: "fixed", left, top: t.top + 2 }} className="z-40 hidden items-center gap-0.5 md:flex" onMouseEnter={() => { keep(); }} onMouseLeave={() => { if (!menu) hideLater(); }}>
      <button aria-label="Tambah blok" title="Tambah blok di bawah" onMouseDown={(e) => e.preventDefault()} onClick={insertBelow} className="grid size-7 place-items-center rounded-sm text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-950"><Plus className="size-4" /></button>
      <button aria-label="Seret atau buka menu blok" title="Seret untuk memindah · klik untuk menu" draggable onDragStart={dragStart} onDragEnd={() => { lock.current = false; }} onMouseDown={select} onClick={() => setMenu((m) => !m)}
        className="grid size-7 cursor-grab place-items-center rounded-sm text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-950 active:cursor-grabbing"><GripVertical className="size-4" /></button>
      <AnimatePresence>
        {menu && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.15 }} onMouseDown={(e) => e.stopPropagation()}
            style={{ transformOrigin: "top left" }} className="absolute left-0 top-8 w-44 rounded-md border border-neutral-200 bg-white p-1 text-sm shadow-[0_12px_32px_-8px_rgba(0,0,0,.18)]">
            <button disabled={index === 0} onClick={() => swap(-1)} className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left hover:bg-neutral-100 disabled:opacity-40"><ArrowUp className="size-4" /> Pindah ke atas</button>
            <button disabled={index === last} onClick={() => swap(1)} className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left hover:bg-neutral-100 disabled:opacity-40"><ArrowDown className="size-4" /> Pindah ke bawah</button>
            <button onClick={duplicate} className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left hover:bg-neutral-100"><Copy className="size-4" /> Duplikat</button>
            <button onClick={remove} className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left hover:bg-neutral-100"><Trash2 className="size-4" /> Hapus</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
