import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Eye } from "lucide-react";
import { listPublic } from "@/lib/blog";
import { useAsync } from "@/lib/useAsync";
import { useCategories } from "@/lib/categories";
import { AdSlot, CardLarge, CardRow, CardSmall, ImageBox, Meta, SectionHead } from "@/components/blog/ui";
import { CategoryChips } from "@/components/blog/CategoryChips";
import { fmtNum } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function Home() {
  const [cat, setCat] = useState<string | undefined>();
  const { data: latest, loading } = useAsync(() => listPublic({ limit: 50 }), []);
  const { data: popular } = useAsync(() => listPublic({ limit: 4, sort: "popular" }), []);
  const { categories, nameOf } = useCategories();
  const publishedArticles = useMemo(() => latest?.items ?? [], [latest]);
  const popularArticles = popular?.items ?? [];
  const hero = publishedArticles[0];
  const rest = useMemo(() => publishedArticles.slice(1), [publishedArticles]);
  const list = useMemo(() => (cat ? publishedArticles.filter((a) => a.category === cat) : rest), [cat, rest, publishedArticles]);

  if (loading) return <p className="wrap py-40 text-center text-neutral-400" role="status">Memuat…</p>;

  if (!hero) {
    return (
      <section className="wrap py-24 text-center lg:py-40">
        <h1 className="display text-[clamp(2.5rem,8vw,7rem)]">Belum ada tulisan.</h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-neutral-500">Kanvasnya masih putih. Tulisan pertama akan muncul di sini.</p>
      </section>
    );
  }

  return (
    <>
      <div className="wrap pt-6 lg:pt-8">
        <CategoryChips active={cat} onChange={setCat} />
      </div>

      {/* Hero: tampil saat tidak ada filter */}
      {!cat && (
        <section className="wrap pt-10 md:pt-14 lg:pt-16" aria-labelledby="hero-title">
          <Meta a={hero} />
          <h1 id="hero-title" className="display mt-5 max-w-[16ch] text-[clamp(2.5rem,8.4vw,8rem)] 3xl:text-[9.5rem]">
            <Link to={`/tulisan/${hero.slug}`}>{hero.title}</Link>
          </h1>
          <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl text-lg text-neutral-500 lg:text-xl">{hero.excerpt}</p>
            <Button asChild className="w-fit"><Link to={`/tulisan/${hero.slug}`}>Baca tulisan <ArrowRight className="size-4" /></Link></Button>
          </div>
          <ImageBox seed={hero.seed} src={hero.cover} className="mt-10 aspect-[4/3] sm:aspect-[16/10] lg:aspect-[21/9]" />
        </section>
      )}

      <div className="wrap mt-16 lg:mt-24"><AdSlot slot="ad4" /></div>

      {/* Terbaru */}
      <section className="wrap mt-20 lg:mt-32" aria-labelledby="terbaru">
        <div id="terbaru"><SectionHead title={cat ? nameOf(cat) : "Terbaru"} action={!cat && categories[0] && <Link to={`/kategori/${categories[0].slug}`} className="hidden text-sm font-medium underline underline-offset-4 sm:block">Lihat semua</Link>} /></div>

        {list.length === 0 ? (
          <p className="mt-10 rounded-md bg-neutral-100 px-6 py-12 text-center text-neutral-500">Belum ada tulisan di kategori ini. Kanvasnya masih putih.</p>
        ) : cat ? (
          <motion.div layout className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">{list.map((a) => <CardSmall key={a.id} a={a} />)}</AnimatePresence>
          </motion.div>
        ) : (
          <>
            {/* grid asimetris: 1 kartu besar + daftar horizontal */}
            <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-12">
              {rest[0] && <CardLarge a={rest[0]} />}
              <div className="flex flex-col gap-8 lg:gap-10">{rest.slice(1, 4).map((a) => <CardRow key={a.id} a={a} />)}</div>
            </div>
            {/* baris dengan rasio gambar berbeda */}
            <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:items-start">
              {rest.slice(4, 7).map((a, i) => <CardSmall key={a.id} a={a} tall={i !== 1} />)}
            </div>
          </>
        )}
      </section>

      <div className="wrap mt-20 lg:mt-28"><AdSlot slot="ad1" /></div>

      {/* Paling banyak dibaca */}
      <section className="wrap mt-20 lg:mt-32" aria-labelledby="populer">
        <div id="populer"><SectionHead title="Paling banyak dibaca" /></div>
        <ol className="mt-8 border-t border-neutral-200">
          {popularArticles.slice(0, 4).map((a, i) => (
            <li key={a.id} className="border-b border-neutral-200">
              <Link to={`/tulisan/${a.slug}`} className="group grid grid-cols-[56px_1fr] items-center gap-x-4 gap-y-1 py-6 sm:grid-cols-[96px_1fr_auto] md:grid-cols-[140px_1fr_auto] md:gap-x-8 lg:grid-cols-[170px_1fr_140px_130px] lg:py-8">
                <span className="font-display text-5xl font-extrabold leading-none tracking-tighter text-neutral-300 transition-colors group-hover:text-neutral-950 sm:text-7xl lg:text-[88px]">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-xl font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-2xl lg:text-4xl">{a.title}</span>
                <span className="label-mono col-start-2 sm:col-start-auto lg:block">{a.categoryName}</span>
                <span className="col-start-2 font-mono text-sm tabular-nums sm:col-start-auto sm:hidden lg:block lg:text-right"><span className="inline-flex items-center gap-1.5 lg:justify-end"><Eye className="size-3.5" aria-hidden />{fmtNum(a.views)}</span></span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
