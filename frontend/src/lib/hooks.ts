import { useEffect, useState } from "react";

/** Simulasi pemuatan data (UI saja). Mengembalikan true selama `ms` milidetik pertama. */
export function useLoading(ms = 700) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return loading;
}
