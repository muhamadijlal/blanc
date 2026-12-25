import { useCallback, useEffect, useRef, useState } from "react";

/** Menjalankan fungsi async saat komponen tampil (dan saat `deps` berubah), dengan status loading/error. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const run = useRef(0);

  const reload = useCallback(() => {
    const id = ++run.current; // abaikan hasil request lama bila ada request yang lebih baru
    setLoading(true);
    fnRef.current()
      .then((d) => { if (id === run.current) { setData(d); setError(null); } })
      .catch((e: Error) => { if (id === run.current) setError(e); })
      .finally(() => { if (id === run.current) setLoading(false); });
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); return () => { run.current++; }; }, deps);

  return { data, error, loading, reload, setData };
}
