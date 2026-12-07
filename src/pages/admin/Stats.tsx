import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Eye } from "lucide-react";
import { allVisitors, articles, categoryName, viewsSeries } from "@/data/articles";
import { LineChart, PageHead, Pager, StatCard } from "@/components/admin/ui";
import { fmtNum } from "@/lib/utils";

/** statistik semua artikel */
export function StatsAll() {
  const sorted = [...articles].filter((a) => a.views > 0).sort((a, b) => b.views - a.views);
  const max = sorted[0]?.views ?? 1;
  const PER = 5;
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(sorted.length / PER));
  const view = sorted.slice(page * PER, page * PER + PER);
  return (
    <>
      <PageHead title="Statistik" desc="Performa semua tulisan." />
      <div className="mb-4 rounded-md border border-neutral-200 bg-white p-4 sm:p-6"><h2 className="mb-4 font-semibold">Views 30 hari terakhir</h2><LineChart data={viewsSeries} /></div>
      <div className="rounded-md border border-neutral-200 bg-white p-4 sm:p-6">
        <h2 className="mb-3 font-semibold">Per artikel</h2>
        <ul>
          {view.map((a) => (
            <li key={a.id} className="border-t border-neutral-100 py-3 first:border-0">
              <Link to={`/admin/artikel/${a.id}/statistik`} className="group block">
                <div className="flex items-baseline justify-between gap-4"><span className="truncate text-sm font-medium group-hover:underline">{a.title}</span><span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs tabular-nums"><Eye className="size-3.5" aria-hidden />{fmtNum(a.views)} <span className="text-neutral-400">·</span> {fmtNum(a.unique)} unik</span></div>
                <div className="mt-2 h-1.5 rounded-full bg-neutral-100"><div className="grow h-full rounded-full bg-neutral-950" style={{ width: `${(a.views / max) * 100}%` }} /></div>
              </Link>
            </li>
          ))}
        </ul>
        <Pager className="mt-3 border-t border-neutral-100 pt-4" page={page} pages={pages} total={sorted.length} perPage={PER} onPage={setPage} />
      </div>
    </>
  );
}

/** statistik satu artikel + tabel pengunjung */
export function ArticleStats() {
  const { id } = useParams();
  const a = articles.find((x) => x.id === id) ?? articles[0];
  const VPER = 6;
  const [vp, setVp] = useState(0);
  const vpages = Math.max(1, Math.ceil(allVisitors.length / VPER));
  const vview = allVisitors.slice(vp * VPER, vp * VPER + VPER);
  return (
    <>
      <Link to="/admin/artikel" className="mb-4 inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-950"><ArrowLeft className="size-4" /> Artikel</Link>
      <PageHead title={a.title} desc={`${categoryName(a.category)} · statistik artikel`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard label="Views" value={fmtNum(a.views)} />
        <StatCard label="Pembaca unik" value={fmtNum(a.unique)} />
        <StatCard label="Rata-rata baca" value="4m 12d" />
        <StatCard label="Scroll depth" value="68%" />
      </div>
      <div className="mt-4 rounded-md border border-neutral-200 bg-white p-4 sm:p-6 lg:mt-6"><h2 className="mb-4 font-semibold">Views harian</h2><LineChart data={viewsSeries.map((v) => Math.round(v * (a.views / 3000 + 0.2)))} /></div>

      <section className="mt-4 rounded-md border border-neutral-200 bg-white lg:mt-6" aria-labelledby="visitors">
        <h2 id="visitors" className="p-4 font-semibold sm:p-6 sm:pb-3">Pengunjung terbaru</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-y border-neutral-200 text-left">{["Waktu", "Referrer", "Perangkat", "Lokasi", "Durasi baca", "Scroll"].map((h) => <th key={h} className="label-mono px-4 py-3 font-normal first:pl-6 last:pr-6">{h}</th>)}</tr></thead>
            <tbody>
              {vview.map((v, i) => (
                <tr key={i} className="border-b border-neutral-100 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs first:pl-6">{v.time}</td>
                  <td className="px-4 py-3">{v.referrer}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-neutral-600">{v.device}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-neutral-600">{v.location}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums">{v.duration}</td>
                  <td className="px-4 py-3 pr-6"><div className="flex items-center gap-2"><div className="h-1.5 w-16 rounded-full bg-neutral-100"><div className="h-full rounded-full bg-neutral-950" style={{ width: `${v.scroll}%` }} /></div><span className="font-mono text-xs tabular-nums">{v.scroll}%</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pager className="border-t border-neutral-100 px-4 py-4 sm:px-6" page={vp} pages={vpages} total={allVisitors.length} perPage={VPER} onPage={setVp} />
      </section>
    </>
  );
}
