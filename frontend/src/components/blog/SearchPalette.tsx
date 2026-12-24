import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, SearchX, TrendingUp } from "lucide-react";
import { categories, categoryName, popularArticles } from "@/data/articles";
import { clearRecent, getRecent, highlightParts, pushRecent, searchArticles } from "@/lib/search";

function Hl({ text, q }: { text: string; q: string }) {
  return (
    <>
      {highlightParts(text, q).map((p, i) =>
        p.hit ? <mark key={i} className="rounded-sm bg-neutral-950 px-0.5 text-white">{p.text}</mark> : <span key={i}>{p.text}</span>,
      )}
    </>
  );
}

import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | undefined>();
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    if (open) { setQ(""); setCat(undefined); setRecent(getRecent()); }
  }, [open]);

  const results = useMemo(() => (q.trim() ? searchArticles(q, cat) : []), [q, cat]);
  const empty = useMemo(() => {
    const base = popularArticles.slice(0, 5);
    return cat ? base.filter((a) => a.category === cat) : base;
  }, [cat]);
  const list = q.trim() ? results : empty;

  const go = (slug: string) => {
    pushRecent(q);
    onClose();
    nav(`/tulisan/${slug}`);
  };

  return (
    <CommandDialog open={open} onOpenChange={(o) => !o && onClose()} title="Cari tulisan" description="Cari tulisan di Blanc" className="top-[12vh] translate-y-0 sm:max-w-2xl" >
      <Command shouldFilter={false} loop className="p-0">
        <CommandInput value={q} onValueChange={setQ} placeholder="Cari tulisan di Blanc" aria-label="Kata kunci" />

        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b px-3 py-3">
          {[{ slug: undefined, name: "Semua" }, ...categories].map((c) => (
            <Button key={c.name} type="button" size="sm" variant={cat === c.slug ? "default" : "outline"} className="shrink-0" onClick={() => setCat(c.slug)}>{c.name}</Button>
          ))}
        </div>

        <CommandList className="max-h-[56vh]">
          {!q.trim() && recent.length > 0 && (
            <div className="px-3 pb-2 pt-3">
              <div className="mb-2 flex items-center justify-between"><span className="label-mono flex items-center gap-1.5"><Clock className="size-3" /> Pencarian terakhir</span><Button type="button" variant="link" size="xs" onClick={() => { clearRecent(); setRecent([]); }}>Hapus</Button></div>
              <div className="flex flex-wrap gap-2">{recent.map((r) => <Button key={r} type="button" size="sm" variant="secondary" onClick={() => setQ(r)}>{r}</Button>)}</div>
            </div>
          )}

          {q.trim() && results.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <SearchX className="size-6 text-neutral-300" />
              <p className="font-display text-xl font-extrabold tracking-tight">Tidak ditemukan</p>
              <p className="text-sm text-neutral-500">Coba kata lain, atau hapus filter kategori.</p>
            </div>
          ) : (
            <CommandGroup heading={!q.trim() ? "Paling banyak dibaca" : `${results.length} hasil`}>
              {list.map((a) => (
                <CommandItem key={a.id} value={a.slug} onSelect={() => go(a.slug)} className="gap-3 py-2.5">
                  {!q.trim() && <TrendingUp className="text-muted-foreground" />}
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium"><Hl text={a.title} q={q} /></div>
                    <div className="truncate text-sm text-muted-foreground"><Hl text={a.excerpt} q={q} /></div>
                  </div>
                  <span className="label-mono hidden shrink-0 sm:block">{categoryName(a.category)}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>

        <div className="hidden items-center gap-4 border-t px-4 py-2.5 text-xs text-muted-foreground sm:flex">
          <span><kbd className="font-mono">↑ ↓</kbd> pilih</span><span><kbd className="font-mono">Enter</kbd> buka</span><span><kbd className="font-mono">Esc</kbd> tutup</span>
        </div>
      </Command>
    </CommandDialog>
  );
}
