import { LayoutGroup, motion } from "motion/react";
import { useCategories } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function CategoryChips({ active, onChange }: { active?: string; onChange: (slug?: string) => void }) {
  const { categories } = useCategories();
  const items = [{ slug: undefined as string | undefined, name: "Semua" }, ...categories];
  return (
    <LayoutGroup id="chips">
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 md:-mx-8 md:px-8 lg:mx-0 lg:px-0" role="tablist" aria-label="Kategori">
        {items.map((c) => {
          const on = active === c.slug;
          return (
            <button key={c.name} role="tab" aria-selected={on} onClick={() => onChange(c.slug)} className={cn("relative shrink-0 rounded-md border px-4 py-2 text-sm font-medium transition-colors", on ? "border-transparent text-white" : "border-neutral-200 text-neutral-500 hover:border-neutral-400 hover:text-neutral-950")}>
              {on && <motion.span layoutId="chip-bg" className="absolute inset-0 rounded-md bg-neutral-950" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{c.name}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
