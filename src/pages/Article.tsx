import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Link2, List, X } from "lucide-react";
import { toast } from "sonner";
import { articles, author, categoryName, publishedArticles, type Article as TArticle, type Template } from "@/data/articles";
import { AdSlot, CardSmall, ImageBox, Meta } from "@/components/blog/ui";
import { Blocks, type OpenFn } from "@/components/blog/ArticleBlocks";
import { Lightbox, type LightboxState } from "@/components/blog/Lightbox";
import { Toc, buildToc, useActiveHeading } from "@/components/blog/Toc";
import { fmtDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function AuthorCard({ a, compact }: { a: TArticle; compact?: boolean }) {
  const share = () => { navigator.clipboard?.writeText(location.href); toast.success("Tautan disalin"); };
  return (
    <div className={compact ? "flex items-center gap-4" : "space-y-6"}>
      <div className="flex items-center gap-3">
        <div className="size-12 shrink-0 overflow-hidden rounded-full"><ImageBox seed={2} className="h-full !rounded-none" label="Foto penulis" /></div>
        <div>
          <div translate="no" className="font-semibold">{author.name}</div>
          <div className="text-xs text-neutral-500">Penulis</div>
        </div>
      </div>
      {!compact && (
        <>
          <p className="text-sm leading-relaxed text-neutral-500">{author.bio}</p>
          <dl className="space-y-3 border-t border-neutral-200 pt-5 text-sm">
            {[["Terbit", fmtDate(a.date)], ["Waktu baca", `${a.readMin} menit`], ["Kategori", categoryName(a.category)]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4"><dt className="label-mono">{k}</dt><dd className="font-mono text-[13px]">{v}</dd></div>
            ))}
          </dl>
          <div className="border-t border-neutral-200 pt-5">
            <p className="label-mono mb-3">Bagikan</p>
            <Button onClick={share} variant="outline"><Link2 className="size-4" /> Salin tautan</Button>
          </div>
        </>
      )}
    </div>
  );
}

function Head({ a, tpl }: { a: TArticle; tpl: Template }) {
  if (tpl === "hero")
    return (
      <header className="relative flex min-h-[88svh] items-end">
        <ImageBox seed={4} className="absolute inset-0 !rounded-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-neutral-950/20 to-transparent" />
        <div className="wrap relative pb-10 pt-32 text-white lg:pb-16">
          <span className="label-mono !text-neutral-300">{categoryName(a.category)} · {fmtDate(a.date)} · {a.readMin} menit baca</span>
          <h1 className="display mt-4 max-w-[18ch] text-[clamp(2.5rem,7.6vw,7rem)] 3xl:text-[8.5rem]">{a.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-neutral-200 lg:text-xl">{a.excerpt}</p>
        </div>
      </header>
    );
  if (tpl === "split")
    return (
      <header className="wrap grid gap-10 pb-6 pt-10 lg:grid-cols-2 lg:items-end lg:gap-16 lg:pt-16">
        <div>
          <Meta a={a} />
          <h1 className="display mt-5 text-[clamp(2.5rem,6vw,6rem)]">{a.title}</h1>
          <p className="mt-6 max-w-xl text-lg text-neutral-500 lg:text-xl">{a.excerpt}</p>
        </div>
        <ImageBox seed={a.seed} className="aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5]" />
      </header>
    );
  return (
    <header className="wrap pt-10 lg:pt-16">
      <nav className="label-mono flex items-center gap-2" aria-label="Breadcrumb"><Link to="/" className="hover:text-neutral-950">Beranda</Link> / <Link to={`/kategori/${a.category}`} className="!text-neutral-950">{categoryName(a.category)}</Link></nav>
      <h1 className="display mt-6 max-w-[18ch] text-[clamp(2.5rem,7vw,6.5rem)] 3xl:text-[8rem]">{a.title}</h1>
      <p className="mt-6 max-w-3xl text-lg text-neutral-500 lg:text-2xl">{a.excerpt}</p>
      <ImageBox seed={a.seed} className="mt-10 aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]" />
    </header>
  );
}

export function Article() {
  const { slug } = useParams();
  const [sp] = useSearchParams();
  const a = articles.find((x) => x.slug === slug);
  const [lb, setLb] = useState<LightboxState | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
  const toc = useMemo(() => (a ? buildToc(a.body) : []), [a]);
  const active = useActiveHeading(toc);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => { if (a) document.title = `${a.title} — Blanc`; }, [a]);

  if (!a) return <Navigate to="/" replace />;
  const tplParam = sp.get("template");
  const tpl: Template = tplParam === "hero" || tplParam === "split" || tplParam === "classic" ? tplParam : a.template;
  const open: OpenFn = (seeds, index, group) => setLb({ seeds, index, group });
  const related = publishedArticles.filter((x) => x.id !== a.id).slice(0, 3);

  return (
    <>
      <motion.div className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-neutral-950" style={{ scaleX: progress }} aria-hidden />

      <Head a={a} tpl={tpl} />

      <div className="wrap mt-10 grid gap-10 lg:mt-16 lg:grid-cols-[220px_minmax(0,1fr)_220px] lg:gap-10 xl:grid-cols-[240px_minmax(0,1fr)_240px] xl:gap-16">
        {/* kiri: penulis (sticky di desktop, di atas di mobile) */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="lg:hidden"><AuthorCard a={a} compact /><p className="label-mono mt-4">{fmtDate(a.date)} · {a.readMin} menit baca</p></div>
          <div className="hidden lg:block"><AuthorCard a={a} /></div>
        </aside>

        {/* tengah: konten */}
        <article className="mx-auto w-full max-w-[680px] 3xl:max-w-[720px]">
          <AdSlot size="inline" slot="ad7" className="mb-10" />
          <Blocks blocks={a.body} open={open} />
          {a.references.length > 0 && (
            <section aria-labelledby="referensi" className="mt-12 border-t border-neutral-200 pt-10">
              <h2 id="referensi" className="font-display text-3xl font-extrabold tracking-[-0.03em]">Referensi</h2>
              <ol className="mt-5 space-y-3 text-[15px]">
                {a.references.map((r, i) => <li key={r} className="flex gap-4"><span className="font-mono text-neutral-400">[{i + 1}]</span><span className="underline decoration-neutral-300 underline-offset-4">{r}</span></li>)}
              </ol>
            </section>
          )}
        </article>

        {/* kanan: daftar isi (sticky) */}
        <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start"><div className="flex flex-col gap-8">{toc.length > 0 && <Toc items={toc} active={active} />}<AdSlot size="square" slot="ad5" /></div></aside>
      </div>

      <div className="wrap mt-20 lg:mt-28"><AdSlot slot="ad3" /></div>

      <section className="wrap mt-20 lg:mt-28" aria-labelledby="terkait">
        <h2 id="terkait" className="display text-4xl sm:text-5xl">Artikel terkait</h2>
        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <CardSmall key={r.id} a={r} />)}</div>
      </section>

      {/* mobile & tablet: tombol daftar isi → drawer */}
      {toc.length > 0 && (
        <>
          <Button onClick={() => setTocOpen(true)} className="fixed bottom-5 right-5 z-40 h-12 rounded-full px-5 shadow-lg lg:hidden" aria-label="Buka daftar isi"><List className="size-4" /> Daftar isi</Button>
          <AnimatePresence>
            {tocOpen && (
              <div className="fixed inset-0 z-[70] lg:hidden">
                <motion.div className="absolute inset-0 bg-neutral-950/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setTocOpen(false)} />
                <motion.div role="dialog" aria-label="Daftar isi" className="absolute inset-x-0 bottom-0 max-h-[75svh] overflow-y-auto rounded-t-md bg-white p-6 pb-10" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}>
                  <button onClick={() => setTocOpen(false)} className="absolute right-4 top-4 rounded-md p-2 hover:bg-neutral-100" aria-label="Tutup"><X className="size-5" /></button>
                  <Toc items={toc} active={active} onPick={() => setTocOpen(false)} />
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </>
      )}

      <Lightbox state={lb} onChange={setLb} />
    </>
  );
}
