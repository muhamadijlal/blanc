import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, FileText, LayoutDashboard, ChevronsUpDown, ExternalLink, LogOut, Megaphone, Menu, Settings, Tags, UserRound, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AdminSkeleton, useRouteLoading } from "@/components/RouteLoader";

export const isAuthed = () => localStorage.getItem("blanc_auth") === "1";

const items = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/artikel", label: "Artikel", icon: FileText },
  { to: "/admin/statistik", label: "Statistik", icon: BarChart3 },
  { to: "/admin/kategori", label: "Kategori", icon: Tags },
  { to: "/admin/iklan", label: "Iklan", icon: Megaphone },
  { to: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
];

function Brand() {
  return (
    <Link to="/admin" translate="no" className="flex items-end gap-2">
      <span className="inline-flex items-end gap-[3px] font-brand text-2xl font-extrabold leading-none tracking-[-0.06em]">blanc<span className="mb-[3px] block size-[6px] border-[1.5px] border-neutral-950 bg-white" /></span>
      <span className="mb-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-500">Studio</span>
    </Link>
  );
}

function readProfile() {
  try { const p = JSON.parse(localStorage.getItem("blanc_profile") ?? "null"); if (p) return p as { name: string; email: string; avatar: string | null }; } catch { /* abaikan */ }
  return { name: "Muhammad", email: "kamu@email.com", avatar: null };
}

function UserMenu({ onLogout }: { onLogout: () => void }) {
  const p = readProfile();
  const initials = p.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="flex w-full items-center gap-3 rounded-md border border-neutral-200 bg-white p-2.5 text-left transition-colors hover:border-neutral-400 data-[state=open]:border-neutral-950 data-[state=open]:bg-neutral-50">
          <Avatar className="size-9" translate="no">
            {p.avatar && <AvatarImage src={p.avatar} alt="" />}
            <AvatarFallback className="bg-neutral-950 text-xs font-semibold text-white">{initials || "B"}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-sm font-medium" translate="no">{p.name}</span><span className="block truncate text-xs text-neutral-500">{p.email}</span></span>
          <ChevronsUpDown className="size-4 shrink-0 text-neutral-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" sideOffset={10} className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-64 p-2">
        <div className="px-3 pb-3 pt-2"><div className="truncate text-sm font-medium" translate="no">{p.name}</div><div className="truncate text-xs text-neutral-500">{p.email}</div></div>
        <DropdownMenuSeparator className="my-1.5" />
        <DropdownMenuGroup className="flex flex-col gap-1">
          <DropdownMenuItem className="gap-3 px-3 py-2.5" asChild><Link to="/admin/profil"><UserRound />Lihat profil</Link></DropdownMenuItem>
          <DropdownMenuItem className="gap-3 px-3 py-2.5" asChild><Link to="/"><ExternalLink />Lihat blog</Link></DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-1.5" />
        <DropdownMenuItem className="gap-3 px-3 py-2.5" variant="destructive" onSelect={onLogout}><LogOut />Keluar</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Nav({ onNavigate, id }: { onNavigate?: () => void; id: string }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Menu admin">
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.end} onClick={onNavigate} className={({ isActive }) => cn("relative flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium transition-colors", isActive ? "text-white" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950")}>
          {({ isActive }) => (<>
            {isActive && <motion.span layoutId={id} transition={{ type: "spring", stiffness: 500, damping: 40 }} className="absolute inset-0 rounded-md bg-neutral-950" />}
            <i.icon className="relative size-[18px]" /><span className="relative">{i.label}</span>
          </>)}
        </NavLink>
      ))}
    </nav>
  );
}

export function AdminLayout() {
  const [drawer, setDrawer] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  const loading = useRouteLoading(600);
  useEffect(() => setDrawer(false), [loc.pathname]);
  if (!isAuthed()) return <Navigate to="/admin/login" replace />;

  const logout = () => { localStorage.removeItem("blanc_auth"); nav("/admin/login"); };

  return (
    <div className="min-h-screen bg-neutral-50 lg:grid lg:grid-cols-[240px_1fr] 3xl:grid-cols-[272px_1fr]">
      {/* sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen flex-col gap-8 border-r border-neutral-200 bg-white p-5 lg:flex">
        <Brand />
        <Nav id="nav-pill-d" />
        <div className="mt-auto"><UserMenu onLogout={logout} /></div>
      </aside>

      {/* topbar mobile/tablet */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4 md:px-6 lg:hidden">
        <Brand />
        <Button onClick={() => setDrawer(true)} variant="ghost" size="icon" aria-label="Buka menu"><Menu className="size-5" /></Button>
      </header>

      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div className="absolute inset-0 bg-neutral-950/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside className="absolute inset-y-0 left-0 flex w-72 flex-col gap-8 bg-white p-5" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}>
              <div className="flex items-center justify-between"><Brand /><Button onClick={() => setDrawer(false)} variant="ghost" size="icon-sm" aria-label="Tutup menu"><X className="size-5" /></Button></div>
              <Nav id="nav-pill-m" onNavigate={() => setDrawer(false)} />
              <div className="mt-auto"><UserMenu onLogout={logout} /></div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <main className="min-w-0 p-4 md:p-6 lg:p-8 3xl:p-12">
        <div className="mx-auto w-full max-w-[1400px] 3xl:max-w-[1680px]">
          {loading ? <AdminSkeleton kind={loc.pathname === "/admin" ? "dashboard" : loc.pathname === "/admin/artikel" ? "table" : "generic"} /> : (
            <motion.div key={loc.pathname} className="stagger" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
              <Outlet />
            </motion.div>
          )}
        </div>
        <footer className="mx-auto mt-12 flex w-full max-w-[1400px] flex-col gap-1 border-t border-neutral-200 pt-5 font-mono text-xs text-neutral-500 sm:flex-row sm:justify-between 3xl:max-w-[1680px]">
          <span><span translate="no">Blanc Studio</span> · Tulisan di atas kanvas putih.</span>
          <span className="flex gap-4"><Link to="/" className="hover:text-neutral-950 hover:underline">Lihat blog</Link><Link to="/admin/pengaturan" className="hover:text-neutral-950 hover:underline">Pengaturan</Link><span>© 2026</span></span>
        </footer>
      </main>
    </div>
  );
}
