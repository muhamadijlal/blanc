import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { PublicSkeleton, useRouteLoading } from "@/components/RouteLoader";
import { Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/blog/ui";
import { SearchPalette } from "@/components/blog/SearchPalette";
import { useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/", label: "Beranda", end: true },
  { to: "/kategori/desain", label: "Kategori" },
  { to: "/tentang", label: "Tentang" },
];

export function PublicLayout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const loc = useLocation();
  const loading = useRouteLoading(650);
  const { seoDescription } = useSettings();

  // deskripsi SEO situs (dari Pengaturan)
  useEffect(() => {
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!tag) { tag = document.createElement("meta"); tag.name = "description"; document.head.appendChild(tag); }
    if (seoDescription) tag.content = seoDescription;
  }, [seoDescription]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen((o) => !o); }
    };
    addEventListener("keydown", h);
    return () => removeEventListener("keydown", h);
  }, []);
  useEffect(() => { setMenu(false); window.scrollTo(0, 0); }, [loc.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="wrap flex h-16 items-center gap-6 lg:h-[72px] lg:gap-10">
          <Logo className="text-[26px] lg:text-[28px]" />
          <nav className="hidden items-center gap-7 text-sm md:flex" aria-label="Menu utama">
            {nav.map((n) => (
              <NavLink key={n.label} to={n.to} end={n.end} className={({ isActive }) => cn("transition-colors", isActive ? "font-medium text-neutral-950" : "text-neutral-500 hover:text-neutral-950")}>{n.label}</NavLink>
            ))}
          </nav>
          <div className="flex-1" />
          <button onClick={() => setSearchOpen(true)} className="hidden h-10 w-64 items-center justify-between rounded-md border border-neutral-200 px-3 text-sm text-neutral-400 transition-colors hover:border-neutral-400 lg:flex xl:w-72" aria-label="Cari tulisan">
            <span className="flex items-center gap-2"><Search className="size-4" /> Cari tulisan di Blanc</span>
            <kbd className="rounded-sm bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-neutral-500">Ctrl K</kbd>
          </button>
          <Button onClick={() => setSearchOpen(true)} variant="ghost" size="icon" className="lg:hidden" aria-label="Cari tulisan"><Search className="size-5" /></Button>
          <Button onClick={() => setMenu((m) => !m)} variant="ghost" size="icon" className="md:hidden" aria-label={menu ? "Tutup menu" : "Buka menu"} aria-expanded={menu}>{menu ? <X className="size-5" /> : <Menu className="size-5" />}</Button>
        </div>
        <AnimatePresence>
          {menu && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden border-t border-neutral-200 bg-white md:hidden" aria-label="Menu seluler">
              <div className="wrap flex flex-col py-2">
                {nav.map((n) => <Link key={n.label} to={n.to} className="border-b border-neutral-100 py-3.5 font-display text-2xl font-extrabold tracking-tight last:border-0">{n.label}</Link>)}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {loading ? <PublicSkeleton article={loc.pathname.startsWith("/tulisan/")} /> : (
          <motion.div key={loc.pathname} className="stagger" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease: "easeOut" }}>
            <Outlet />
          </motion.div>
        )}
      </main>

      <footer className="mt-24 border-t border-neutral-200 lg:mt-32">
        <div className="wrap py-12 lg:py-16">
          <div className="flex flex-col gap-10 md:flex-row md:justify-between">
            <div className="max-w-sm">
              <Logo className="text-3xl" />
              <p className="mt-3 text-neutral-500">Tulisan di atas kanvas putih.</p>
            </div>
            <div className="grid grid-cols-2 gap-12 sm:gap-24">
              {[["Jelajah", ["Beranda", "Kategori", "Tentang"]], ["Ikuti", ["RSS", "Instagram", "GitHub"]]].map(([h, ls]) => (
                <div key={h as string}>
                  <div className="label-mono mb-3">{h as string}</div>
                  <ul className="space-y-2 text-sm">{(ls as string[]).map((l) => <li key={l}><a href="#" className="hover:underline">{l}</a></li>)}</ul>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-12 flex flex-col justify-between gap-2 border-t border-neutral-200 pt-6 font-mono text-xs text-neutral-500 sm:flex-row">
            <span><span translate="no">© 2026 Blanc</span></span>
            <span>Dibuat untuk diri sendiri</span>
          </div>
        </div>
      </footer>

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
