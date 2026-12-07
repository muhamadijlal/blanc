import { Fragment, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Eye, MoreHorizontal, type LucideIcon } from "lucide-react";
import type { Status } from "@/data/articles";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch as UiSwitch } from "@/components/ui/switch";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export function StatCard({ label, value, hint, icon: Icon }: { label: string; value: string; hint?: string; icon?: LucideIcon }) {
  return (
    <div className="lift rounded-md border border-neutral-200 bg-white p-4 sm:p-5">
      <div className="flex items-center gap-1.5 text-[13px] text-neutral-500">{Icon && <Icon className="size-4" aria-hidden />}{label}</div>
      <div className="mt-2 truncate font-display text-3xl font-extrabold leading-none tracking-tight tabular-nums sm:text-4xl 3xl:text-5xl">{value}</div>
      {hint && <div className="mt-2 font-mono text-xs text-neutral-500">{hint}</div>}
    </div>
  );
}

const statusStyle: Record<Status, { label: string; cls: string }> = {
  published: { label: "Published", cls: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  draft: { label: "Draft", cls: "border-amber-200 bg-amber-50 text-amber-700" },
  inactive: { label: "Nonaktif", cls: "border-rose-200 bg-rose-50 text-rose-700" },
};
export const StatusBadge = ({ s }: { s: Status }) => (
  <Badge variant="outline" className={cn("h-6 rounded-sm px-2 font-mono text-[11px] uppercase tracking-wider", statusStyle[s].cls)}>
    <span className={cn("size-1.5 rounded-full", s === "published" ? "bg-emerald-500" : s === "draft" ? "bg-amber-500" : "bg-rose-500")} />{statusStyle[s].label}
  </Badge>
);

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <UiSwitch checked={checked} onCheckedChange={onChange} aria-label={label} />;
}

export function Menu({ items }: { items: Array<{ label: string; onClick: () => void; danger?: boolean; icon?: LucideIcon }> }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Aksi"><MoreHorizontal /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end" className="w-52">
        <DropdownMenuGroup>
          {items.map((i) => (
            <Fragment key={i.label}>{i.danger && <DropdownMenuSeparator />}
            <DropdownMenuItem key={i.label} variant={i.danger ? "destructive" : "default"} onSelect={i.onClick}>{i.icon && <i.icon />}{i.label}</DropdownMenuItem></Fragment>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Dialog konfirmasi (shadcn AlertDialog). Isi tombol aksi ditaruh di children. */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle className="font-display text-2xl font-extrabold tracking-tight">{title}</AlertDialogTitle></AlertDialogHeader>
        <AlertDialogDescription asChild><div>{children}</div></AlertDialogDescription>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function PageHead({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold leading-none tracking-[-0.035em] sm:text-4xl">{title}</h1>
        {desc && <p className="mt-2 text-sm text-neutral-500">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

/** tanggal untuk N hari terakhir (berakhir hari ini), mis. "7 Des" */
function lastDays(n: number) {
  const today = new Date("2026-12-07T00:00:00");
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (n - 1 - i));
    return d;
  });
}
const shortDate = (d: Date) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const longDate = (d: Date) => d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

/** grafik garis monokrom dengan sumbu X (tanggal), sumbu Y (views), dan tooltip nilai saat di-hover */
export function LineChart({ data, className, unit = "views" }: { data: number[]; className?: string; unit?: string }) {
  const W = 600, H = 200, P = 8;
  const [hover, setHover] = useState<number | null>(null);
  const top = Math.max(...data);
  // pembulatan sumbu Y ke angka "cantik"
  const step = Math.pow(10, Math.floor(Math.log10(top / 4 || 1)));
  const niceStep = [1, 2, 2.5, 5, 10].map((m) => m * step).find((st) => st * 4 >= top) ?? step * 10;
  const max = niceStep * 4, min = 0;
  const ticks = [4, 3, 2, 1, 0].map((k) => niceStep * k);
  const x = (i: number) => (i / (data.length - 1)) * W; // garis menyentuh kedua tepi grafik
  const y = (v: number) => H - P - ((v - min) / (max - min)) * (H - P * 2);
  const d = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const days = lastDays(data.length);
  const every = data.length > 20 ? 5 : data.length > 10 ? 3 : 1;
  const xLabels = days.map((dt, i) => ({ i, t: shortDate(dt) })).filter(({ i }) => (data.length - 1 - i) % every === 0);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setHover(Math.round(ratio * (data.length - 1)));
  };
  const pct = (i: number) => (x(i) / W) * 100;

  return (
    <div className={cn("flex gap-3", className)}>
      {/* sumbu Y */}
      <div className="relative h-48 w-9 shrink-0 font-mono text-[11px] tabular-nums text-neutral-500 sm:h-56 3xl:h-72" aria-hidden>
        {ticks.map((t, k) => <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${(k / 4) * 100}%` }}>{t >= 1000 ? `${t / 1000}k` : t}</span>)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-48 sm:h-56 3xl:h-72" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="size-full overflow-visible" role="img" aria-label={`Grafik ${unit} ${data.length} hari terakhir`}>
            {[0, 0.25, 0.5, 0.75, 1].map((t) => <line key={t} x1={0} x2={W} y1={P + (H - P * 2) * t} y2={P + (H - P * 2) * t} stroke="#e4e4e7" vectorEffect="non-scaling-stroke" />)}
            <path className="fade-late" d={`${d} L${x(data.length - 1)},${H - P} L${x(0)},${H - P} Z`} fill="#0a0a0a" fillOpacity="0.05" />
            <path className="draw" d={d} fill="none" stroke="#0a0a0a" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          {hover !== null && (
            <>
              <div className="pointer-events-none absolute inset-y-0 w-px bg-neutral-950/30" style={{ left: `${pct(hover)}%` }} />
              <div className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-neutral-950" style={{ left: `${pct(hover)}%`, top: `${(y(data[hover]) / H) * 100}%` }} />
              <div className="pointer-events-none absolute z-10 -translate-y-full whitespace-nowrap rounded-md bg-neutral-950 px-2.5 py-1.5 text-xs text-white shadow-lg" style={{ left: `clamp(60px, ${pct(hover)}%, calc(100% - 60px))`, top: `max(0px, calc(${(y(data[hover]) / H) * 100}% - 12px))`, transform: "translate(-50%, -100%)" }}>
                <div className="font-mono text-[10px] text-neutral-300">{longDate(days[hover])}</div>
                <div className="flex items-center gap-1.5 font-medium tabular-nums"><Eye className="size-3.5" aria-hidden />{data[hover].toLocaleString("id-ID")}</div>
              </div>
            </>
          )}
        </div>
        {/* sumbu X */}
        <div className="relative mt-2 h-4 font-mono text-[11px] text-neutral-500" aria-hidden>
          {xLabels.map(({ i, t }) => <span key={i} className={cn("absolute whitespace-nowrap", i === 0 ? "" : i === data.length - 1 ? "-translate-x-full" : "-translate-x-1/2")} style={{ left: `${pct(i)}%` }}>{t}</span>)}
        </div>
      </div>
    </div>
  );
}

/** pagination bernomor untuk tabel/daftar */
export function Pager({ page, pages, total, perPage, onPage, className }: { page: number; pages: number; total: number; perPage: number; onPage: (p: number) => void; className?: string }) {
  if (total <= perPage) return null;
  const from = page * perPage + 1, to = Math.min(total, (page + 1) * perPage);
  const nums = Array.from({ length: pages }, (_, i) => i).filter((i) => pages <= 7 || i === 0 || i === pages - 1 || Math.abs(i - page) <= 1);
  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground", className)}>
      <span className="font-mono text-xs">{from}–{to} dari {total}</span>
      <div className="flex items-center gap-1">
        <Button size="icon-xs" variant="outline" aria-label="Halaman sebelumnya" disabled={page === 0} onClick={() => onPage(page - 1)}><ChevronLeft /></Button>
        {nums.map((n, k) => (
          <Fragment key={n}>
            {k > 0 && n - nums[k - 1] > 1 && <span className="px-1">…</span>}
            <Button size="icon-xs" className="text-xs" variant={n === page ? "default" : "outline"} aria-label={`Halaman ${n + 1}`} aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)}>{n + 1}</Button>
          </Fragment>
        ))}
        <Button size="icon-xs" variant="outline" aria-label="Halaman berikutnya" disabled={page >= pages - 1} onClick={() => onPage(page + 1)}><ChevronRight /></Button>
      </div>
    </nav>
  );
}
