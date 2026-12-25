import { Link } from "react-router-dom";
import { Eye, Plus } from "lucide-react";
import { listAllAdmin, viewsPerDay } from "@/lib/blog";
import { useAsync } from "@/lib/useAsync";
import { LineChart, PageHead, StatCard, StatusBadge } from "@/components/admin/ui";
import { fmtDate, fmtNum } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Dashboard() {
  const { data, loading } = useAsync(listAllAdmin, []);
  const { data: series } = useAsync(() => viewsPerDay(30), []);
  const viewsSeries = series ?? Array.from({ length: 30 }, () => 0);
  const articles = data ?? [];
  const popularArticles = articles.filter((a) => a.status === "published").sort((a, b) => b.views - a.views);
  const total = articles.length;
  const views = articles.reduce((s, a) => s + a.views, 0);
  const unique = articles.reduce((s, a) => s + a.unique, 0);
  const top = popularArticles[0];
  const recent = [...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  if (loading) return <p className="py-24 text-center text-neutral-400" role="status">Memuat…</p>;

  return (
    <>
      <PageHead title="Dashboard" desc="Ringkasan blog kamu." action={<Button asChild className="w-fit"><Link to="/admin/artikel/baru"><Plus className="size-4" /> Tulis baru</Link></Button>} />

      <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard label="Total artikel" value={fmtNum(total)} hint={`${articles.filter((a) => a.status === "published").length} terbit`} />
        <StatCard label="Total views" value={fmtNum(views)} hint="30 hari terakhir" />
        <StatCard label="Pembaca unik" value={fmtNum(unique)} hint="30 hari terakhir" />
        <StatCard label="Terpopuler" value={fmtNum(top?.views ?? 0)} hint={top ? top.title.slice(0, 26) + "…" : "Belum ada"} />
      </div>

      <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-6">
        <section className="min-w-0 rounded-md border border-neutral-200 bg-white p-4 sm:p-6" aria-labelledby="g-views">
          <div className="mb-4 flex items-end justify-between"><h2 id="g-views" className="font-semibold">Views 30 hari terakhir</h2><span className="inline-flex items-center gap-1.5 font-mono text-xs text-neutral-500"><Eye className="size-3.5" aria-hidden />{fmtNum(viewsSeries.reduce((a, b) => a + b, 0))} total</span></div>
          <LineChart data={viewsSeries} />
        </section>

        <section className="min-w-0 rounded-md border border-neutral-200 bg-white p-4 sm:p-6" aria-labelledby="g-top">
          <h2 id="g-top" className="mb-2 font-semibold">Paling banyak dibaca</h2>
          {popularArticles.length === 0 && <p className="py-6 text-sm text-neutral-500">Belum ada tulisan terbit.</p>}
          <ol>
            {popularArticles.slice(0, 5).map((a, i) => (
              <li key={a.id} className="flex items-baseline gap-3 border-t border-neutral-100 py-3 first:border-0">
                <span className="w-6 font-mono text-xs text-neutral-400">{String(i + 1).padStart(2, "0")}</span>
                <Link to={`/admin/artikel/${a.id}/statistik`} className="min-w-0 flex-1 truncate text-sm hover:underline">{a.title}</Link>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-neutral-500"><Eye className="size-3.5" aria-hidden />{fmtNum(a.views)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="mt-4 rounded-md border border-neutral-200 bg-white p-4 sm:p-6 lg:mt-6" aria-labelledby="g-recent">
        <div className="mb-3 flex items-center justify-between"><h2 id="g-recent" className="font-semibold">Terbaru</h2><Link to="/admin/artikel" className="text-sm underline underline-offset-4">Semua artikel</Link></div>
        {recent.length === 0 && <p className="py-6 text-sm text-neutral-500">Belum ada tulisan. <Link to="/admin/artikel/baru" className="underline underline-offset-4">Mulai menulis</Link></p>}
        <ul>
          {recent.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-neutral-100 py-3 first:border-0">
              <span className="min-w-0 flex-1 basis-56 truncate font-medium">{a.title}</span>
              <span className="label-mono">{a.categoryName}</span>
              <span className="label-mono hidden sm:inline">{fmtDate(a.date)}</span>
              <StatusBadge s={a.status} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
