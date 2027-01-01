import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Editor } from "@tiptap/core";
import type { Transaction } from "@tiptap/pm/state";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BADGE_PRESETS, findBadges, type BadgeColors } from "./extensions/badge";

interface Target extends BadgeColors { left: number; top: number }

const WIDTH = 264;
const HEIGHT = 128;

/** Pilihan warna badge; muncul di bawah badge saat kursor atau seleksi menyentuhnya */
export function BadgeTools({ editor }: { editor: Editor }) {
  const [t, setT] = useState<Target | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const badge = editor.isEditable ? findBadges(editor.state.doc, editor.state.selection)[0] : undefined;
      // fokus boleh pindah ke pemilih warna di panel ini
      if (!badge || (!editor.view.hasFocus() && !panel.current?.contains(document.activeElement))) return setT(null);
      const a = editor.view.coordsAtPos(badge.from);
      const b = editor.view.coordsAtPos(badge.to, -1);
      const below = b.bottom + 8;
      setT({
        bg: badge.bg, color: badge.color,
        left: Math.max(8, Math.min(a.left, window.innerWidth - WIDTH - 8)),
        top: below + HEIGHT > window.innerHeight ? a.top - HEIGHT - 8 : below,
      });
    };
    // Blur diabaikan: membuka pemilih warna memindahkan fokus dari editor. Panel ditutup lewat klik di luar.
    const onTransaction = ({ transaction }: { transaction: Transaction }) => { if (!transaction.getMeta("blur")) update(); };
    const outside = (e: PointerEvent) => {
      const el = e.target as Node;
      if (!panel.current?.contains(el) && !editor.view.dom.contains(el)) setT(null);
    };
    editor.on("transaction", onTransaction);
    editor.on("focus", update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("pointerdown", outside);
    return () => {
      editor.off("transaction", onTransaction);
      editor.off("focus", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("pointerdown", outside);
    };
  }, [editor]);

  if (!t) return null;
  const picker = (key: keyof BadgeColors, label: string) => (
    <label className="flex cursor-pointer items-center gap-1.5 rounded-sm px-1.5 py-1 text-xs text-neutral-700 hover:bg-neutral-100">
      <input type="color" value={t[key]} onChange={(e) => editor.commands.setBadgeColors({ [key]: e.target.value })} aria-label={`Warna ${label.toLowerCase()} badge`}
        className="size-5 cursor-pointer appearance-none rounded-sm border border-neutral-300 bg-transparent p-0 [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-0" />
      {label}
    </label>
  );

  return createPortal(
    <div ref={panel} role="toolbar" aria-label="Warna badge" style={{ position: "fixed", left: t.left, top: t.top, width: WIDTH }}
      className="z-40 rounded-md border border-neutral-200 bg-white p-2 shadow-[0_12px_32px_-8px_rgba(0,0,0,.18)]">
      <div className="grid grid-cols-8 gap-1">
        {BADGE_PRESETS.map((p) => {
          const active = p.bg === t.bg && p.color === t.color;
          return (
            <button key={p.name} type="button" title={p.name} aria-label={p.name} aria-pressed={active} onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().setBadgeColors({ bg: p.bg, color: p.color }).run()}
              style={{ background: p.bg, color: p.color }}
              className={cn("grid h-7 place-items-center rounded-sm text-xs font-semibold", active && "ring-2 ring-neutral-950 ring-offset-1")}>A</button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center gap-1 border-t border-neutral-100 pt-2">
        {picker("color", "Teks")}
        {picker("bg", "Latar")}
        <button type="button" title="Hapus badge (teks tetap ada)" aria-label="Hapus badge" onMouseDown={(e) => e.preventDefault()} onClick={() => editor.chain().focus().removeBadge().run()}
          className="ml-auto grid size-7 place-items-center rounded-sm text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"><Trash2 className="size-3.5" /></button>
      </div>
    </div>,
    document.body,
  );
}
