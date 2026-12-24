import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { Block } from "@/data/articles";
import { cn } from "@/lib/utils";

export interface TocItem { id: string; text: string; level: 2 | 3 }

export const buildToc = (blocks: Block[]): TocItem[] =>
  blocks.flatMap((b) => (b.type === "h2" || b.type === "h3" ? [{ id: b.id, text: b.text, level: (b.type === "h2" ? 2 : 3) as 2 | 3 }] : []));

export function useActiveHeading(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  return active;
}

export function Toc({ items, active, onPick }: { items: TocItem[]; active?: string; onPick?: () => void }) {
  return (
    <nav aria-label="Daftar isi">
      <p className="label-mono mb-4">Daftar isi</p>
      <ul className="relative border-l border-neutral-200">
        {items.map((i) => (
          <li key={i.id} className="relative">
            {active === i.id && <motion.span layoutId="toc-active" className="absolute -left-px top-0 h-full w-[2px] bg-neutral-950" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            <a href={`#${i.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(i.id)?.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", `#${i.id}`); onPick?.(); }} className={cn("block py-2 pl-4 text-sm leading-snug transition-colors", i.level === 3 && "pl-7", active === i.id ? "font-medium text-neutral-950" : "text-neutral-500 hover:text-neutral-950")}>
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
