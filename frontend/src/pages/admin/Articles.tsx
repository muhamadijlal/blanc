import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, ArrowUpDown, BarChart3, ChevronLeft, ChevronRight, Eye, EyeOff, type LucideIcon, FilePen, Globe, Plus, Power, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Article, Status } from "@/data/articles";
import { deleteArticle, listAllAdmin, updateArticle } from "@/lib/blog";
import { useCategories } from "@/lib/categories";
import { useAsync } from "@/lib/useAsync";
import { Menu, Modal, PageHead, Pager, StatusBadge } from "@/components/admin/ui";
import { fmtDate, fmtNum } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type SortKey = "title" | "date" | "views";
const PAGE = 8;

function SortHead({ label, icon: Icon, k, sort, onSort, className }: { label: string; icon?: LucideIcon; k: SortKey; sort: { k: SortKey; dir: 1 | -1 } | null; onSort: (k: SortKey) => void; className?: string }) {
  const SortIcon = sort?.k === k ? (sort.dir === 1 ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <TableHead className={className}>
      <Button type="button" variant="ghost" size="sm" className="-ml-3 font-mono text-[11px] font-normal uppercase tracking-[0.12em] text-muted-foreground" onClick={() => onSort(k)}>{Icon && <Icon />}{label}<SortIcon /></Button>
    </TableHead>
  );
}

export function Articles() {
  const nav = useNavigate();
  const { categories } = useCategories();
  const { data, loading, error } = useAsync(listAllAdmin, []);
  const [rows, setRows] = useState<Article[]>([]);
  useEffect(() => { if (data) setRows(data); }, [data]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [del, setDel] = useState<Article | "bulk" | null>(null);

  const list = useMemo(() => {
    const f = rows.filter((a) => (status === "all" || a.status === status) && (cat === "all" || a.category === cat) && a.title.toLowerCase().includes(q.toLowerCase()));
    if (!sort) return f;
    return [...f].sort((a, b) => (sort.k === "title" ? a.title.localeCompare(b.title) : sort.k === "date" ? a.date.localeCompare(b.date) : a.views - b.views) * sort.dir);
  }, [rows, q, status, cat, sort]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const view = list.slice(cur * PAGE, cur * PAGE + PAGE);
  const allOn = view.length > 0 && view.every((a) => picked.has(a.id));
  const someOn = view.some((a) => picked.has(a.id));

  const toggle = (id: string, on: boolean) => setPicked((p) => { const n = new Set(p); if (on) n.add(id); else n.delete(id); return n; });
  const toggleAll = (on: boolean) => setPicked((p) => { const n = new Set(p); view.forEach((a) => (on ? n.add(a.id) : n.delete(a.id))); return n; });
  const onSort = (k: SortKey) => setSort((s) => (s?.k === k ? (s.dir === 1 ? { k, dir: -1 } : null) : { k, dir: 1 }));

  const fail = (e: unknown) => toast.error(e instanceof Error ? e.message : "Terjadi kesalahan");

  /** ubah status beberapa artikel sekaligus lewat API, lalu perbarui tabel */
  const changeStatus = async (ids: string[], s: Status, msg: string) => {
    try {
      await Promise.all(ids.map((id) => updateArticle(id, { status: s })));
      setRows((r) => r.map((a) => (ids.includes(a.id) ? { ...a, status: s } : a)));
      toast.success(msg);
    } catch (e) { fail(e); }
  };
  const setS = (id: string, s: Status, msg: string) => changeStatus([id], s, msg);
  const menuFor = (a: Article) => [
    { label: "Edit", icon: FilePen, onClick: () => nav(`/admin/artikel/${a.id}/edit`) },
    a.status === "published" ? { label: "Unpublish", icon: EyeOff, onClick: () => setS(a.id, "draft", "Dikembalikan ke draft") } : { label: "Publish", icon: Globe, onClick: () => setS(a.id, "published", "Artikel diterbitkan") },
    ...(a.status !== "inactive" ? [{ label: "Nonaktifkan", icon: Power, onClick: () => setS(a.id, "inactive", "Artikel dinonaktifkan") }] : []),
    { label: "Statistik", icon: BarChart3, onClick: () => nav(`/admin/artikel/${a.id}/statistik`) },
    { label: "Hapus", icon: Trash2, danger: true, onClick: () => setDel(a) },
  ];

  const confirmDelete = async () => {
    const ids = del === "bulk" ? picked : new Set([(del as Article).id]);
    try {
      await Promise.all([...ids].map((id) => deleteArticle(id)));
      setRows((r) => r.filter((a) => !ids.has(a.id)));
      setPicked((p) => { const n = new Set(p); ids.forEach((i) => n.delete(i)); return n; });
      toast.success(ids.size > 1 ? `${ids.size} tulisan dihapus` : "Tulisan dihapus");
    } catch (e) { fail(e); }
    setDel(null);
  };

  return (
    <>
      <PageHead title="Artikel" desc={`${rows.length} tulisan`} action={<Button asChild className="w-fit"><Link to="/admin/artikel/baru"><Plus /> Tulis baru</Link></Button>} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-neutral-400" />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Cari judul…" className="pl-9" aria-label="Cari judul" />
        </div>
        <Combobox className="sm:w-44" aria-label="Filter status" value={status} onValueChange={(v) => { setStatus(v as "all" | Status); setPage(0); }} placeholder="Semua status" searchPlaceholder="Cari status…" options={[{ value: "all", label: "Semua status" }, ...(["published", "draft", "inactive"] as Status[]).map((s) => ({ value: s, label: s === "inactive" ? "Nonaktif" : s === "draft" ? "Draft" : "Published", render: <StatusBadge s={s} /> }))]} />
        <Combobox className="sm:w-48" aria-label="Filter kategori" value={cat} onValueChange={(v) => { setCat(v); setPage(0); }} placeholder="Semua kategori" searchPlaceholder="Cari kategori…" options={[{ value: "all", label: "Semua kategori" }, ...categories.map((c) => ({ value: c.slug, label: c.name }))]} />
      </div>

      {picked.size > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm" role="status">
          <span className="font-medium">{picked.size} dipilih</span>
          <Button size="sm" variant="outline" onClick={() => changeStatus([...picked], "published", "Tulisan terpilih diterbitkan")}><Globe />Publish</Button>
          <Button size="sm" variant="outline" onClick={() => changeStatus([...picked], "inactive", "Tulisan terpilih dinonaktifkan")}><Power />Nonaktifkan</Button>
          <Button size="sm" variant="destructive" onClick={() => setDel("bulk")}><Trash2 />Hapus</Button>
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setPicked(new Set())}>Batal pilih</Button>
        </div>
      )}

      {loading ? (
        <p className="py-16 text-center text-neutral-400" role="status">Memuat…</p>
      ) : error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-700" role="alert">{error.message}</p>
      ) : list.length === 0 ? (
        <div className="rounded-md border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <p className="font-display text-2xl font-extrabold tracking-tight">Belum ada tulisan.</p>
          <p className="mt-1 text-neutral-500">Kanvasnya masih putih.</p>
          <Button asChild className="mt-5"><Link to="/admin/artikel/baru">Mulai menulis</Link></Button>
        </div>
      ) : (
        <>
          {/* DataTable: tablet ke atas */}
          <div className="hidden overflow-hidden rounded-md border bg-card md:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-12 pl-4"><Checkbox aria-label="Pilih semua" checked={allOn ? true : someOn ? "indeterminate" : false} onCheckedChange={(v) => toggleAll(v === true)} /></TableHead>
                  <SortHead label="Judul" k="title" sort={sort} onSort={onSort} />
                  <TableHead className="label-mono hidden font-normal lg:table-cell">Kategori</TableHead>
                  <TableHead className="label-mono font-normal">Status</TableHead>
                  <SortHead label="Tanggal" k="date" sort={sort} onSort={onSort} className="hidden xl:table-cell" />
                  <SortHead label="Views" icon={Eye} k="views" sort={sort} onSort={onSort} className="text-right [&_button]:ml-auto [&_button]:-mr-3" />
                  <TableHead className="w-14" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {view.map((a) => (
                  <TableRow key={a.id} className="row-in" style={{ "--i": view.indexOf(a) } as React.CSSProperties} data-state={picked.has(a.id) ? "selected" : undefined}>
                    <TableCell className="pl-4"><Checkbox aria-label={`Pilih ${a.title}`} checked={picked.has(a.id)} onCheckedChange={(v) => toggle(a.id, v === true)} /></TableCell>
                    <TableCell className="max-w-[320px]"><div className="truncate font-medium">{a.title}</div><div className="truncate text-xs text-muted-foreground lg:hidden">{a.categoryName}</div></TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">{a.categoryName}</TableCell>
                    <TableCell><StatusBadge s={a.status} /></TableCell>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground xl:table-cell">{fmtDate(a.date)}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums"><span className="inline-flex items-center justify-end gap-1.5"><Eye className="size-3.5 text-muted-foreground" aria-hidden />{fmtNum(a.views)}</span></TableCell>
                    <TableCell className="pr-2"><Menu items={menuFor(a)} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* kartu: mobile */}
          <ul className="flex flex-col gap-3 md:hidden">
            {view.map((a) => (
              <li key={a.id} className="rounded-md border bg-card p-4">
                <div className="flex items-start gap-3">
                  <Checkbox className="mt-1" aria-label={`Pilih ${a.title}`} checked={picked.has(a.id)} onCheckedChange={(v) => toggle(a.id, v === true)} />
                  <p className="flex-1 font-medium leading-snug">{a.title}</p><Menu items={menuFor(a)} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 pl-7"><StatusBadge s={a.status} /><span className="label-mono">{a.categoryName}</span><span className="label-mono">{fmtDate(a.date)}</span><span className="ml-auto inline-flex items-center gap-1 font-mono text-xs tabular-nums"><Eye className="size-3.5" aria-hidden />{fmtNum(a.views)}</span></div>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>{picked.size} dari {list.length} baris dipilih.</span>
          </div>
          <Pager className="mt-3" page={cur} pages={pages} total={list.length} perPage={PAGE} onPage={setPage} />
        </>
      )}

      <Modal open={!!del} onClose={() => setDel(null)} title={del === "bulk" ? `Hapus ${picked.size} tulisan?` : "Hapus tulisan ini?"}>
        <p className="mt-2 text-sm text-neutral-500">{del === "bulk" ? "Semua tulisan terpilih" : `“${(del as Article | null)?.title}”`} akan dihapus dan tidak bisa dikembalikan.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDel(null)}>Batal</Button>
          <Button variant="destructive" onClick={confirmDelete}>Hapus</Button>
        </div>
      </Modal>
    </>
  );
}
