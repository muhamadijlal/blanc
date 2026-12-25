// Klien HTTP untuk API backend.
// - access token disimpan di memori (bukan localStorage), refresh token ada di cookie httpOnly
// - bila access token kedaluwarsa (401), otomatis refresh sekali lalu mengulang request

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:4000/api";

export class ApiError extends Error {
  constructor(public status: number, message: string, public errors?: Array<{ field: string; message: string }>) {
    super(message);
  }
}

export interface PageMeta { page: number; limit: number; total: number; totalPages: number }

let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => { accessToken = token; };

/** dipanggil saat sesi benar-benar berakhir (refresh gagal) */
let onSessionExpired: () => void = () => {};
export const setSessionExpiredHandler = (fn: () => void) => { onSessionExpired = fn; };

/** alamat server (tanpa /api), untuk gambar unggahan */
export const ASSET_ORIGIN = new URL(BASE).origin;

async function send(path: string, method: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {};
  const isFile = body instanceof Blob; // file dikirim apa adanya, bukan JSON
  if (isFile) headers["Content-Type"] = body.type;
  else if (body !== undefined) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  try {
    return await fetch(`${BASE}${path}`, {
      method,
      headers,
      credentials: "include", // kirim cookie refresh token
      body: body === undefined ? undefined : isFile ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Tidak bisa terhubung ke server. Pastikan backend berjalan.");
  }
}

// Beberapa request yang gagal 401 bersamaan hanya memicu satu refresh.
let refreshing: Promise<boolean> | null = null;

export function refreshAccessToken(): Promise<boolean> {
  refreshing ??= (async () => {
    try {
      const res = await send("/auth/refresh", "POST");
      if (!res.ok) return false;
      accessToken = (await res.json()).data.accessToken;
      return true;
    } catch {
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

async function request<T>(path: string, method = "GET", body?: unknown): Promise<{ data: T; meta?: PageMeta }> {
  let res = await send(path, method, body);

  if (res.status === 401 && !path.startsWith("/auth/") && accessToken) {
    if (await refreshAccessToken()) res = await send(path, method, body);
    else { accessToken = null; onSessionExpired(); }
  }

  if (res.status === 204) return { data: undefined as T };
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, json?.message ?? "Terjadi kesalahan", json?.errors);
  return { data: json.data as T, meta: json.meta };
}

export const get = <T>(path: string) => request<T>(path).then((r) => r.data);
export const getPage = <T>(path: string) => request<T[]>(path).then((r) => ({ items: r.data, meta: r.meta! }));
export const post = <T>(path: string, body?: unknown) => request<T>(path, "POST", body).then((r) => r.data);
export const put = <T>(path: string, body: unknown) => request<T>(path, "PUT", body).then((r) => r.data);
export const del = (path: string) => request<void>(path, "DELETE").then(() => undefined);

export const qs = (params: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") s.set(k, String(v));
  const str = s.toString();
  return str ? `?${str}` : "";
};
