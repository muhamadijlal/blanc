import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { JSONContent } from "@tiptap/core";
import { cn } from "@/lib/utils";

export interface TocItem { id: string; text: string; level: 2 | 3 }

const textOf = (n: JSONContent): string => (n.text ?? "") + (n.content ?? []).map(textOf).join("");

/** Daftar isi dari heading level 2 dan 3 pada isi artikel. Id dibuat berurutan: bagian-1, bagian-2, ... */
export const buildToc = (nodes: JSONContent[]): TocItem[] => {
  const items: TocItem[] = [];
  const visit = (n: JSONContent) => {
    const level = n.attrs?.level;
    if (n.type === "heading" && (level === 2 || level === 3)) items.push({ id: `bagian-${items.length + 1}`, text: textOf(n), level });
    else n.content?.forEach(visit); // heading di dalam kolom, callout, dst.
  };
  nodes.forEach(visit);
  return items;
};

/** Heading hasil render Tiptap belum punya id; beri id sesuai urutan daftar isi. Mengembalikan true bila sudah siap. */
export function useHeadingIds(container: React.RefObject<HTMLElement | null>, items: TocItem[]) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = container.current;
    if (!el || items.length === 0) return;
    const assign = () => {
      const heads = el.querySelectorAll(".tiptap :is(h2, h3):not([contenteditable=false])");
      if (heads.length < items.length) return;
      heads.forEach((h, i) => { if (items[i]) h.id = items[i].id; });
      setReady(true);
    };
    assign();
    const mo = new MutationObserver(assign);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [container, items]);
  return ready;
}

export function useActiveHeading(items: TocItem[], ready = true) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    if (!ready) return;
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
  }, [items, ready]);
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
