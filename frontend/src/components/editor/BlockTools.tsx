import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { findParentNode, type Editor } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { CellSelection } from "@tiptap/pm/tables";
import { Minus, PanelTop, Plus, Square, TableCellsMerge, TableCellsSplit, Trash2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Target { kind: "table" | "columns"; top: number; left: number; width: number }

/** tinggi toolbar editor yang menempel di atas + jarak */
const MIN_TOP = 64;
const HEIGHT = 36;
/** jarak toolbar ke blok; kolom punya garis bantu di luar tepinya, jadi perlu sedikit lebih jauh */
const GAP = { table: 6, columns: 12 };

const findBlock = findParentNode((n) => n.type.name === "table" || n.type.name === "columns");

function Tool({ icon: Icon, text, label, active, disabled, onClick }: { icon: LucideIcon; text?: string; label: string; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={cn("inline-flex h-7 shrink-0 items-center gap-1 rounded-sm px-2 text-xs text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 disabled:pointer-events-none disabled:opacity-35", active && "bg-neutral-100 text-neutral-950")}>
      <Icon className="size-3.5" />{text}
    </button>
  );
}
const Sep = () => <span aria-hidden className="mx-0.5 h-5 w-px shrink-0 bg-neutral-200" />;

/** Alat untuk tabel dan bagian dua kolom; muncul di atas blok saat kursor berada di dalamnya */
export function BlockTools({ editor }: { editor: Editor }) {
  const [t, setT] = useState<Target | null>(null);

  useEffect(() => {
    const update = () => {
      const { selection } = editor.state;
      // saat teks diseleksi, giliran toolbar format yang tampil
      const found = selection.empty || selection instanceof CellSelection ? findBlock(selection) : undefined;
      const el = found && editor.isEditable && editor.view.hasFocus() ? editor.view.nodeDOM(found.pos) : null;
      if (!found || !(el instanceof HTMLElement)) return setT(null);
      const r = el.getBoundingClientRect();
      if (r.bottom < MIN_TOP + HEIGHT || r.top > window.innerHeight) return setT(null);
      const kind = found.node.type.name as Target["kind"];
      setT({ kind, top: Math.max(MIN_TOP, r.top - HEIGHT - GAP[kind]), left: r.left, width: r.width });
    };
    editor.on("transaction", update);
    editor.on("focus", update);
    editor.on("blur", update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      editor.off("transaction", update);
      editor.off("focus", update);
      editor.off("blur", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [editor]);

  if (!t) return null;
  const c = () => editor.chain().focus();
  /** hapus baris/kolom; bila yang dihapus paling akhir, kursor dikembalikan ke dalam tabel agar toolbar tidak hilang */
  const remove = (what: "deleteRow" | "deleteColumn") => {
    const pos = findBlock(editor.state.selection)?.pos;
    if (pos === undefined) return;
    c()[what]().command(({ tr }) => {
      const table = tr.doc.nodeAt(pos);
      if (table?.type.name === "table" && findBlock(tr.selection)?.pos !== pos) tr.setSelection(TextSelection.near(tr.doc.resolve(pos + table.nodeSize - 1), -1));
      return true;
    }).run();
  };
  const canSplit = editor.can().splitCell();

  return createPortal(
    <div role="toolbar" aria-label={t.kind === "table" ? "Alat tabel" : "Alat kolom"} style={{ position: "fixed", top: t.top, left: t.left, maxWidth: t.kind === "table" ? Math.min(window.innerWidth - t.left - 8, Math.max(t.width, 480)) : t.width }}
      className="no-scrollbar z-40 flex h-9 items-center overflow-x-auto rounded-md border border-neutral-200 bg-white p-1 shadow-[0_8px_24px_-8px_rgba(0,0,0,.18)]">
      {t.kind === "table" ? (
        <>
          <Tool icon={Plus} text="Baris" label="Tambah baris di bawah" onClick={() => c().addRowAfter().run()} />
          <Tool icon={Minus} text="Baris" label="Hapus baris ini" onClick={() => remove("deleteRow")} />
          <Sep />
          <Tool icon={Plus} text="Kolom" label="Tambah kolom di kanan" onClick={() => c().addColumnAfter().run()} />
          <Tool icon={Minus} text="Kolom" label="Hapus kolom ini" onClick={() => remove("deleteColumn")} />
          <Sep />
          <Tool icon={PanelTop} text="Judul" label="Baris pertama sebagai judul tabel" onClick={() => c().toggleHeaderRow().run()} />
          <Tool icon={canSplit ? TableCellsSplit : TableCellsMerge} label={canSplit ? "Pisahkan sel" : "Gabungkan sel (seret untuk memilih beberapa sel)"} disabled={!canSplit && !editor.can().mergeCells()} onClick={() => c().mergeOrSplit().run()} />
          <Tool icon={Trash2} label="Hapus tabel" onClick={() => c().deleteTable().run()} />
        </>
      ) : (
        <>
          <Tool icon={Square} text="Jadikan 1 kolom" label="Jadikan 1 kolom (isi tetap ada)" onClick={() => c().unwrapColumns().run()} />
          <Tool icon={Trash2} label="Hapus bagian 2 kolom" onClick={() => c().deleteColumns().run()} />
        </>
      )}
    </div>,
    document.body,
  );
}
