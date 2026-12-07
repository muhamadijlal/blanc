import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

/** true sebentar setiap kali rute berganti (simulasi pemuatan data) */
export function useRouteLoading(ms: number) {
  const { pathname } = useLocation();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [pathname, ms]);
  return loading;
}

export function PublicSkeleton({ article }: { article: boolean }) {
  return article ? (
    <div className="wrap py-12" aria-busy="true" aria-label="Memuat tulisan">
      <Skeleton className="h-3 w-32" /><Skeleton className="mt-5 h-14 w-full max-w-3xl" /><Skeleton className="mt-3 h-14 w-2/3" />
      <Skeleton className="mt-10 aspect-[21/9] w-full" />
      <div className="mx-auto mt-10 flex max-w-[680px] flex-col gap-3">{[100, 95, 100, 70, 100, 90].map((w, i) => <Skeleton key={i} className="h-4" style={{ width: `${w}%` }} />)}</div>
    </div>
  ) : (
    <div className="wrap py-10" aria-busy="true" aria-label="Memuat">
      <div className="flex gap-2">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-9 w-20" />)}</div>
      <Skeleton className="mt-12 h-3 w-40" /><Skeleton className="mt-5 h-20 w-full max-w-4xl" /><Skeleton className="mt-3 h-20 w-3/4" />
      <Skeleton className="mt-8 aspect-[21/9] w-full" />
      <div className="mt-12 grid gap-8 md:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <div key={i}><Skeleton className="aspect-[4/3] w-full" /><Skeleton className="mt-4 h-3 w-24" /><Skeleton className="mt-3 h-6 w-full" /><Skeleton className="mt-2 h-4 w-2/3" /></div>)}</div>
    </div>
  );
}

export function AdminSkeleton({ kind }: { kind: "dashboard" | "table" | "generic" }) {
  return (
    <div aria-busy="true" aria-label="Memuat">
      <Skeleton className="h-9 w-48" /><Skeleton className="mt-3 h-4 w-64" />
      {kind === "dashboard" && (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-md" />)}</div>
          <div className="mt-6 grid gap-4 lg:grid-cols-[1.7fr_1fr] lg:gap-6"><Skeleton className="h-72 rounded-md" /><Skeleton className="h-72 rounded-md" /></div>
          <Skeleton className="mt-6 h-64 rounded-md" />
        </>
      )}
      {kind === "table" && (
        <>
          <div className="mt-8 flex gap-3"><Skeleton className="h-10 w-72" /><Skeleton className="h-10 w-40" /><Skeleton className="h-10 w-48" /></div>
          <div className="mt-4 overflow-hidden rounded-md border bg-card">
            {Array.from({ length: 7 }).map((_, i) => <div key={i} className="flex items-center gap-4 border-b px-4 py-4 last:border-0"><Skeleton className="size-4" /><Skeleton className="h-4 flex-1" /><Skeleton className="hidden h-4 w-24 lg:block" /><Skeleton className="h-6 w-20" /><Skeleton className="h-4 w-12" /></div>)}
          </div>
        </>
      )}
      {kind === "generic" && <div className="mt-8 flex flex-col gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-md" />)}</div>}
    </div>
  );
}
