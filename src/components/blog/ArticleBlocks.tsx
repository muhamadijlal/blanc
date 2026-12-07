import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Block } from "@/data/articles";
import { Code } from "@/lib/highlight";
import { AdSlot, ImageBox } from "@/components/blog/ui";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type OpenFn = (seeds: number[], index: number, group: string) => void;

function Slider({ seeds, group, open }: { seeds: number[]; group: string; open: OpenFn }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (d: number) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto" aria-roledescription="carousel">
        {seeds.map((s, i) => (
          <div key={i} className="w-[82%] shrink-0 snap-center sm:w-[70%]">
            <ImageBox seed={s} layoutId={`${group}-${i}`} className="aspect-[4/3]" onClick={() => open(seeds, i, group)} label={`Gambar ${i + 1}`} />
          </div>
        ))}
      </div>
      <Button onClick={() => move(-1)} variant="outline" size="icon" className="absolute left-3 top-1/2 size-10 -translate-y-1/2 rounded-full border-white/70 bg-white/90 shadow-md backdrop-blur hover:bg-white" aria-label="Sebelumnya"><ChevronLeft className="size-5" /></Button>
      <Button onClick={() => move(1)} variant="outline" size="icon" className="absolute right-3 top-1/2 size-10 -translate-y-1/2 rounded-full border-white/70 bg-white/90 shadow-md backdrop-blur hover:bg-white" aria-label="Berikutnya"><ChevronRight className="size-5" /></Button>
    </div>
  );
}

function Gallery({ variant, seeds, group, open }: { variant: "two" | "three" | "masonry" | "hero"; seeds: number[]; group: string; open: OpenFn }) {
  const img = (i: number, cls: string) => <ImageBox key={i} seed={seeds[i]} layoutId={`${group}-${i}`} className={cls} onClick={() => open(seeds, i, group)} label={`Gambar ${i + 1}`} />;
  if (variant === "two") return <div className="grid grid-cols-2 gap-3">{seeds.slice(0, 2).map((_, i) => img(i, "aspect-square"))}</div>;
  if (variant === "three") return <div className="grid grid-cols-3 gap-3">{seeds.slice(0, 3).map((_, i) => img(i, "aspect-[3/4]"))}</div>;
  if (variant === "hero")
    return (
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">{img(0, "aspect-[2/1]")}</div>
        {img(1, "aspect-[4/3]")}
        {img(2, "aspect-[4/3]")}
      </div>
    );
  const h = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[4/3]", "aspect-[3/4]", "aspect-square"];
  return (
    <div className="columns-2 gap-3 sm:columns-3 [&>*]:mb-3">
      {seeds.map((_, i) => <div key={i} className="break-inside-avoid">{img(i, h[i % h.length])}</div>)}
    </div>
  );
}

export function Blocks({ blocks, open }: { blocks: Block[]; open: OpenFn }) {
  return (
    <div className="prose-blanc">
      {blocks.map((b, i) => {
        const g = `b${i}`;
        switch (b.type) {
          case "h2":
            return <h2 key={i} id={b.id} className="scroll-mt-28 pt-12 pb-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-neutral-950 md:text-4xl">{b.text}</h2>;
          case "h3":
            return <h3 key={i} id={b.id} className="scroll-mt-28 pt-8 pb-3 font-display text-2xl font-extrabold leading-[1.1] tracking-[-0.02em] text-neutral-950">{b.text}</h3>;
          case "p":
            return <p key={i} className="mb-6">{b.text}</p>;
          case "quote":
            return <blockquote key={i} className="my-10 border-l-4 border-neutral-950 pl-6 font-display text-[26px] font-extrabold leading-[1.18] tracking-[-0.02em] text-neutral-950 md:text-3xl">{b.text}</blockquote>;
          case "callout":
            return <div key={i} className="my-8 rounded-md bg-neutral-100 px-5 py-5 md:px-6"><div className="label-mono mb-2">{b.label}</div><p className="text-[17px] leading-relaxed">{b.text}</p></div>;
          case "ul":
            return <ul key={i} className="mb-6 list-disc space-y-2 pl-6 marker:text-neutral-400">{b.items.map((t) => <li key={t}>{t}</li>)}</ul>;
          case "ol":
            return <ol key={i} className="mb-6 list-decimal space-y-2 pl-6 marker:font-mono marker:text-neutral-400">{b.items.map((t) => <li key={t}>{t}</li>)}</ol>;
          case "code":
            return <pre key={i} translate="no" className="code-block my-8 overflow-x-auto rounded-md px-5 py-4 font-mono text-sm leading-relaxed"><Code text={b.text} lang={b.lang} /></pre>;
          case "image":
            return (
              <figure key={i} className={cn("my-10", b.width === "wide" && "lg:-mx-12 3xl:-mx-20", b.width === "full" && "lg:-mx-24 3xl:-mx-40")}>
                <ImageBox seed={b.seed} layoutId={`${g}-0`} className="aspect-[3/2]" onClick={() => open([b.seed], 0, g)} />
                <figcaption className="mt-3 text-sm text-neutral-500">{b.caption}</figcaption>
              </figure>
            );
          case "gallery":
            return <figure key={i} className="my-10"><Gallery variant={b.variant} seeds={b.seeds} group={g} open={open} />{b.caption && <figcaption className="mt-3 text-sm text-neutral-500">{b.caption}</figcaption>}</figure>;
          case "slider":
            return <figure key={i} className="my-10"><Slider seeds={b.seeds} group={g} open={open} />{b.caption && <figcaption className="mt-1 text-sm text-neutral-500">{b.caption}</figcaption>}</figure>;
          case "ad":
            return <AdSlot key={i} size="inline" slot="ad2" className="my-10" />;
          case "divider":
            return <hr key={i} className="my-12 border-neutral-200" />;
        }
      })}
    </div>
  );
}
