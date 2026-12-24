import { useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import type { Editor } from "@tiptap/core";
import { cn } from "@/lib/utils";
import { filterSlash } from "./slashItems";

interface State { query: string; from: number; to: number; left: number; top: number }

/** Menu "/" — muncul saat mengetik / di awal baris atau setelah spasi */
export function SlashMenu({ editor, keyRef }: { editor: Editor; keyRef: MutableRefObject<(e: KeyboardEvent) => boolean> }) {
  const [st, setSt] = useState<State | null>(null);
  const [index, setIndex] = useState(0);
  const dismissed = useRef<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const items = st ? filterSlash(st.query) : [];

  const detect = useCallback(() => {
    const { selection } = editor.state;
    if (!selection.empty || !editor.isEditable) return setSt(null);
    const $from = selection.$from;
    if (!$from.parent.isTextblock || $from.parent.type.spec.code) return setSt(null);
    const before = $from.parent.textBetween(0, $from.parentOffset, undefined, "￼");
    const m = /(?:^|\s)\/([^\s/]*)$/.exec(before);
    if (!m) { dismissed.current = null; return setSt(null); }
    const len = m[1].length + 1;
    const from = selection.from - len;
    if (dismissed.current === from) return setSt(null);
    const c = editor.view.coordsAtPos(selection.from);
    setSt((p) => { if (!p || p.query !== m[1]) setIndex(0); return { query: m[1], from, to: selection.from, left: c.left, top: c.bottom + 8 }; });
  }, [editor]);

  useEffect(() => {
    editor.on("transaction", detect);
    return () => { editor.off("transaction", detect); };
  }, [editor, detect]);

  const choose = useCallback((i: number) => {
    if (!st) return;
    const item = filterSlash(st.query)[i];
    if (item) item.run(editor, { from: st.from, to: st.to });
    setSt(null);
  }, [editor, st]);

  keyRef.current = (e) => {
    if (!st) return false;
    if (e.key === "Escape") { dismissed.current = st.from; setSt(null); return true; }
    if (!items.length) return false;
    if (e.key === "ArrowDown") { setIndex((i) => (i + 1) % items.length); return true; }
    if (e.key === "ArrowUp") { setIndex((i) => (i - 1 + items.length) % items.length); return true; }
    if (e.key === "Enter" || e.key === "Tab") { choose(index); return true; }
    return false;
  };

  useEffect(() => { listRef.current?.querySelector<HTMLElement>("[data-active=true]")?.scrollIntoView({ block: "nearest" }); }, [index, st?.query]);

  const W = 288;
  const left = st ? Math.max(12, Math.min(st.left, window.innerWidth - W - 12)) : 0;
  const flip = st ? st.top + 340 > window.innerHeight : false;

  return createPortal(
    <AnimatePresence>
      {st && (
        <motion.div
          key="slash"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          style={{ position: "fixed", left, top: flip ? undefined : st.top, bottom: flip ? window.innerHeight - st.top + 28 : undefined, width: W, transformOrigin: flip ? "bottom left" : "top left" }}
          className="z-50 overflow-hidden rounded-md border border-neutral-200 bg-white shadow-[0_12px_32px_-8px_rgba(0,0,0,.18)]"
          onMouseDown={(e) => e.preventDefault()}
        >
          <div className="label-mono border-b border-neutral-100 px-3 py-2">{st.query ? `Mencari “${st.query}”` : "Sisipkan blok"}</div>
          <div ref={listRef} role="listbox" className="max-h-[300px] overflow-y-auto p-1">
            {items.length === 0 && <p className="px-3 py-6 text-center text-sm text-neutral-500">Tidak ada blok yang cocok. Coba kata lain.</p>}
            {items.map((it, i) => (
              <button key={it.title} role="option" aria-selected={i === index} data-active={i === index} onMouseEnter={() => setIndex(i)} onClick={() => choose(i)}
                className={cn("flex w-full items-center gap-3 rounded-sm px-2 py-1.5 text-left", i === index ? "bg-neutral-100" : "")}>
                <span className="grid size-9 shrink-0 place-items-center rounded-md border border-neutral-200 bg-white"><it.icon className="size-4" /></span>
                <span className="min-w-0"><span className="block text-sm font-medium">{it.title}</span><span className="block truncate text-xs text-neutral-500">{it.hint}</span></span>
              </button>
            ))}
          </div>
          <div className="flex gap-3 border-t border-neutral-100 px-3 py-1.5 font-mono text-[10px] text-neutral-400"><span>↑↓ pilih</span><span>↵ sisipkan</span><span>esc tutup</span></div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
