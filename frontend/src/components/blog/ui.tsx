import { Link } from "react-router-dom";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useAd } from "@/lib/ads";
import { fmtDate, type Article } from "@/lib/types";

/* ---------- Logo ---------- */
export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link to="/" translate="no" aria-label="Blanc — beranda" className={cn("inline-flex items-end gap-[3px] font-brand text-[26px] font-extrabold leading-none tracking-[-0.06em]", light ? "text-white" : "text-neutral-950", className)}>
      blanc
      <span className={cn("mb-[3px] block size-[6px] border-[1.5px]", light ? "border-white bg-neutral-950" : "border-neutral-950 bg-white")} aria-hidden />
    </Link>
  );
}

/* ---------- Gambar generatif ---------- */
import { Art } from "./Art";
import { assetUrl } from "@/lib/blog";

export function ImageBox({ seed = 0, src, className, label, layoutId, onClick, natural }: { seed?: number; src?: string | null; className?: string; label?: string; layoutId?: string; onClick?: () => void; natural?: boolean }) {
  // natural: gambar tampil utuh dengan rasio aslinya (tidak dipotong)
  const whole = natural && !!src;
  const common = cn("relative block w-full overflow-hidden rounded-sm bg-neutral-200", onClick && "cursor-zoom-in", className);
  // ada thumbnail: tampilkan gambarnya; tidak ada: gambar pola bawaan
  const picture = src ? <img src={assetUrl(src)} alt="" className={whole ? "block h-auto w-full" : "absolute inset-0 size-full object-cover"} /> : <Art seed={seed} />;
  const props = { className: common, onClick, role: onClick ? "button" : "img", "aria-label": label ?? "Gambar" };
  return layoutId ? (
    <motion.div layoutId={layoutId} {...props}>{picture}</motion.div>
  ) : (
    <div {...props}>{picture}</div>
  );
}

/* ---------- Kartu artikel ---------- */

export function Meta({ a, className }: { a: Article; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
      <span className="label-mono !text-neutral-950">{a.categoryName}</span>
      <span className="label-mono">{fmtDate(a.date)}</span>
    </div>
  );
}

const reveal = { initial: { opacity: 0, y: 12 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.35, ease: "easeOut" as const } };

export function CardLarge({ a }: { a: Article }) {
  return (
    <motion.article layout {...reveal} className="group">
      <Link to={`/tulisan/${a.slug}`} className="block">
        <div className="overflow-hidden rounded-sm"><ImageBox natural seed={a.seed} src={a.cover} className={cn("transition-transform duration-500 ease-out group-hover:scale-[1.04]", !a.cover && "aspect-[4/3] md:aspect-[16/10]", "transition-opacity group-hover:opacity-90")} /></div>
        <Meta a={a} className="mt-4" />
        <h3 className="mt-2 font-display text-[28px] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-4xl lg:text-[44px] 3xl:text-5xl">{a.title}</h3>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-500">{a.excerpt}</p>
      </Link>
    </motion.article>
  );
}

export function CardSmall({ a, tall }: { a: Article; tall?: boolean }) {
  return (
    <motion.article layout {...reveal} className="group">
      <Link to={`/tulisan/${a.slug}`} className="block">
        <div className="overflow-hidden rounded-sm"><ImageBox natural seed={a.seed} src={a.cover} className={cn("transition-transform duration-500 ease-out group-hover:scale-[1.04]", !a.cover && (tall ? "aspect-[3/4]" : "aspect-square"), "transition-opacity group-hover:opacity-90")} /></div>
        <Meta a={a} className="mt-4" />
        <h3 className="mt-2 font-display text-2xl font-extrabold leading-[1.06] tracking-[-0.03em] lg:text-[28px]">{a.title}</h3>
      </Link>
    </motion.article>
  );
}

export function CardRow({ a }: { a: Article }) {
  return (
    <motion.article layout {...reveal} className="group">
      <Link to={`/tulisan/${a.slug}`} className="grid grid-cols-[112px_1fr] gap-4 sm:grid-cols-[160px_1fr] sm:gap-5">
        <div className="overflow-hidden rounded-sm"><ImageBox natural seed={a.seed} src={a.cover} className={cn("transition-transform duration-500 ease-out group-hover:scale-[1.04]", !a.cover && "aspect-[4/5]", "transition-opacity group-hover:opacity-90")} /></div>
        <div className="min-w-0">
          <Meta a={a} />
          <h3 className="mt-2 font-display text-xl font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-2xl">{a.title}</h3>
          <p className="mt-2 text-sm text-neutral-500">{a.readMin} menit baca</p>
        </div>
      </Link>
    </motion.article>
  );
}

/* ---------- Slot iklan ---------- */
export function AdSlot({ size = "banner", slot, className }: { size?: "banner" | "inline" | "square"; slot?: string; className?: string }) {
  const ad = useAd(slot);
  if (!ad.active) return null;

  // iklan sudah diisi: tampilkan gambarnya; klik membuka tab baru
  if (ad.image) {
    const img = <img src={assetUrl(ad.image)} alt="Iklan" loading="lazy" className="block h-full max-h-full w-full object-contain" />;
    return (
      <aside aria-label="Iklan" className={cn("overflow-hidden rounded-sm bg-neutral-100", size === "banner" ? "h-28 md:h-36" : size === "square" ? "aspect-[6/5] w-full" : "h-24", className)}>
        {ad.link ? <a href={ad.link} target="_blank" rel="sponsored noopener noreferrer" className="block size-full">{img}</a> : img}
      </aside>
    );
  }

  // slot kosong: kotak penanda hanya saat pengembangan, tidak tampil ke pembaca
  if (!import.meta.env.DEV) return null;
  return (
    <aside aria-label="Iklan" className={cn("flex flex-col items-center justify-center gap-1 rounded-sm bg-neutral-100 text-center", size === "banner" ? "h-28 md:h-36" : size === "square" ? "aspect-[6/5] w-full" : "h-24", className)}>
      <span className="label-mono">Iklan</span>
      <span className="text-sm text-neutral-400">{size === "banner" ? "Slot banner" : size === "square" ? "Slot iklan 300 × 250" : "Slot iklan 680 × 100"}</span>
    </aside>
  );
}

/* ---------- Judul section ---------- */
export function SectionHead({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="display text-4xl sm:text-5xl lg:text-6xl">{title}</h2>
      {action}
    </div>
  );
}
