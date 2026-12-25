import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/lib/auth";

/** Pembungkus route admin: belum login -> ke halaman login. */
export function RequireAuth() {
  const { status } = useAuth();
  if (status === "loading") return <p className="grid min-h-screen place-items-center text-neutral-400" role="status">Memuat…</p>;
  if (status === "guest") return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}
