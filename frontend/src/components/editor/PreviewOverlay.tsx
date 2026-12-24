import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EditorContent, useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
import { Monitor, Smartphone, X } from "lucide-react";
import { categoryName } from "@/data/articles";
import { cn } from "@/lib/utils";
import { readerExtensions } from "./extensions";
import type { Meta } from "./SettingsSheet";
import { Button } from "@/components/ui/button";

function Reader({ content }: { content: JSONContent }) {
  const editor = useEditor({ extensions: readerExtensions(), content, editable: false }, [JSON.stringify(content)]);
  return <EditorContent editor={editor} />;
}

/** Pratinjau tulisan seperti yang dilihat pembaca */
export function PreviewOverlay({ open, title, meta, content, onClose }: { open: boolean; title: string; meta: Meta; content: JSONContent; onClose: () => void }) {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.3 }} className="fixed inset-0 z-[60] flex flex-col bg-neutral-100" role="dialog" aria-label="Pratinjau">
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-neutral-200 bg-white px-4">
            <span className="label-mono">Pratinjau</span>
            <div className="mx-auto flex rounded-md border border-neutral-200 p-0.5">
              <button onClick={() => setMobile(false)} aria-pressed={!mobile} className={cn("inline-flex h-8 items-center gap-1.5 rounded-sm px-3 text-sm", !mobile && "bg-neutral-950 text-white")}><Monitor className="size-4" /> Desktop</button>
              <button onClick={() => setMobile(true)} aria-pressed={mobile} className={cn("inline-flex h-8 items-center gap-1.5 rounded-sm px-3 text-sm", mobile && "bg-neutral-950 text-white")}><Smartphone className="size-4" /> Mobile</button>
            </div>
            <Button onClick={onClose} variant="ghost" size="icon-sm" aria-label="Tutup pratinjau"><X className="size-4" /></Button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className={cn("mx-auto overflow-hidden rounded-md border border-neutral-200 bg-white transition-[max-width] duration-300", mobile ? "max-w-[390px]" : "max-w-[1100px]")}>
              <article className="px-6 py-12 md:px-10">
                <div className="mx-auto max-w-[680px]">
                  {meta.category && <div className="label-mono">{categoryName(meta.category)}</div>}
                  <h1 className="display mt-3 text-4xl md:text-6xl">{title || "Tanpa judul"}</h1>
                  {meta.excerpt && <p className="mt-5 text-xl leading-snug text-neutral-500">{meta.excerpt}</p>}
                  {meta.cover && <img src={meta.cover} alt="" className="mt-8 w-full rounded-sm" />}
                  <div className="mt-10"><Reader content={content} /></div>
                </div>
              </article>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
