import { Link, useParams } from "react-router-dom";
import { listPublic } from "@/lib/blog";
import { useAsync } from "@/lib/useAsync";
import { useCategories } from "@/lib/categories";
import { AdSlot, CardSmall } from "@/components/blog/ui";
import { cn } from "@/lib/utils";

export function Category() {
  const { slug = "" } = useParams();
  const { categories, nameOf } = useCategories();
  const { data, loading } = useAsync(() => listPublic({ category: slug, limit: 50 }), [slug]);
  const list = data?.items ?? [];
  return (
    <section className="wrap pt-10 lg:pt-16">
      <p className="label-mono">Kategori</p>
      <h1 className="display mt-3 text-[clamp(3rem,10vw,9rem)]">{nameOf(slug)}</h1>
      <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {categories.map((c) => (
          <Link key={c.slug} to={`/kategori/${c.slug}`} className={cn("shrink-0 rounded-md border px-4 py-2 text-sm font-medium", c.slug === slug ? "border-neutral-950 bg-neutral-950 text-white" : "border-neutral-200 text-neutral-500 hover:border-neutral-400")}>{c.name}</Link>
        ))}
      </div>
      {loading ? (
        <p className="mt-12 text-center text-neutral-400" role="status">Memuat…</p>
      ) : list.length ? (
        <>
        <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{list.map((a) => <CardSmall key={a.id} a={a} />)}</div>
        <div className="mt-16"><AdSlot slot="ad6" /></div>
        </>
      ) : (
        <p className="mt-12 rounded-md bg-neutral-100 px-6 py-12 text-center text-neutral-500">Belum ada tulisan di sini. Kanvasnya masih putih.</p>
      )}
    </section>
  );
}
