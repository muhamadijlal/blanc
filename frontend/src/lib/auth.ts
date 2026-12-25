import { useSyncExternalStore } from "react";
import * as api from "./api";

export interface User { id: number; name: string; email: string }
type State = { status: "loading" | "authed" | "guest"; user: User | null };

let state: State = { status: "loading", user: null };
const listeners = new Set<() => void>();
const set = (next: State) => { state = next; listeners.forEach((l) => l()); };

api.setSessionExpiredHandler(() => set({ status: "guest", user: null }));

/** dipanggil sekali saat aplikasi dibuka: coba pulihkan sesi dari refresh token di cookie */
let started = false;
export async function initAuth() {
  if (started) return;
  started = true;
  if (await api.refreshAccessToken()) {
    try { set({ status: "authed", user: await api.get<User>("/auth/me") }); return; } catch { /* jatuh ke guest */ }
  }
  set({ status: "guest", user: null });
}

export async function login(email: string, password: string) {
  const { accessToken, user } = await api.post<{ accessToken: string; user: User }>("/auth/login", { email, password });
  api.setAccessToken(accessToken);
  set({ status: "authed", user });
}

export async function logout() {
  try { await api.post("/auth/logout"); } catch { /* tetap keluar di sisi klien */ }
  api.setAccessToken(null);
  set({ status: "guest", user: null });
}

export const useAuth = () =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => state);
