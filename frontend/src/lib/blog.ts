// Fungsi-fungsi untuk memanggil endpoint artikel dan kategori.
import type { JSONContent } from "@tiptap/core";
import type { Article, Status, Template } from "@/data/articles";
import { ASSET_ORIGIN, del, get, getPage, post, put, qs, type PageMeta } from "./api";

/** Path gambar dari server ("/uploads/x.jpg") jadi alamat lengkap; alamat lain dibiarkan. */
export const assetUrl = (src?: string | null) => (src?.startsWith("/uploads/") ? ASSET_ORIGIN + src : src ?? undefined);

/** Dimensi wajib thumbnail artikel (px). Samakan dengan COVER_SIZE di backend/src/services/upload.service.js */
export const COVER_SIZE = { width: 1280, height: 720 };

/** Unggah gambar ke server, hasilnya path gambar. */
export const uploadImage = (file: File) => post<{ url: string }>("/admin/uploads", file).then((r) => r.url);
/** Unggah thumbnail artikel; server menolak bila dimensinya tidak tepat COVER_SIZE. */
export const uploadCover = (file: File) => post<{ url: string }>("/admin/uploads?for=cover", file).then((r) => r.url);

export interface Author { name: string; github: string | null; githubUrl: string | null; avatar: string | null }
export interface Category { id: number; slug: string; name: string }

/** bentuk artikel dari API (id angka, uniqueViews) */
interface ApiArticle extends Omit<Article, "id" | "unique" | "category" | "body" | "references" | "seoTitle" | "seoDesc"> {
  seoTitle?: string; seoDesc?: string; id: number; uniqueViews: number; category: string | null; body?: JSONContent[]; references?: string[];
}

const toArticle = (a: ApiArticle): Article => ({
  ...a,
  id: String(a.id),
  unique: a.uniqueViews,
  category: a.category ?? "",
  seoTitle: a.seoTitle ?? "",
  seoDesc: a.seoDesc ?? "",
  categoryName: a.categoryName ?? "",
  body: a.body ?? [],
  references: a.references ?? [],
});

export interface ArticleQuery { page?: number; limit?: number; category?: string; q?: string; sort?: "latest" | "popular"; status?: Status }
type Page = { items: Article[]; meta: PageMeta };

const mapPage = (p: { items: ApiArticle[]; meta: PageMeta }): Page => ({ items: p.items.map(toArticle), meta: p.meta });

// ----- publik -----
export const listPublic = (q: ArticleQuery = {}) => getPage<ApiArticle>(`/articles${qs({ ...q })}`).then(mapPage);
export const getPublic = (slug: string) => get<ApiArticle>(`/articles/${encodeURIComponent(slug)}`).then(toArticle);
export const addView = (slug: string) => post(`/articles/${encodeURIComponent(slug)}/views`);
export const getAuthor = () => get<Author>("/author");
export const listCategories = () => get<Category[]>("/categories");

// ----- admin -----
/** views per hari (hari ini paling akhir); tanpa articleId = semua artikel */
export const viewsPerDay = (days = 30, articleId?: string) =>
  get<{ date: string; views: number }[]>(`/admin/stats/views${qs({ days, articleId })}`).then((r) => r.map((d) => d.views));
export const listAdmin = (q: ArticleQuery = {}) => getPage<ApiArticle>(`/admin/articles${qs({ ...q })}`).then(mapPage);
export const getAdmin = (id: string) => get<ApiArticle>(`/admin/articles/${id}`).then(toArticle);

/** ambil semua artikel (semua halaman). Cukup untuk blog pribadi. */
export async function listAllAdmin(): Promise<Article[]> {
  const all: Article[] = [];
  for (let page = 1; ; page++) {
    const { items, meta } = await listAdmin({ page, limit: 50 });
    all.push(...items);
    if (page >= meta.totalPages) return all;
  }
}

export interface ArticleInput {
  title?: string; slug?: string; excerpt?: string; category?: string | null; tags?: string[];
  status?: Status; template?: Template; cover?: string | null; seoTitle?: string; seoDesc?: string; readMin?: number; body?: JSONContent[]; references?: string[];
}
export const createArticle = (input: ArticleInput) => post<ApiArticle>("/admin/articles", input).then(toArticle);
export const updateArticle = (id: string, input: ArticleInput) => put<ApiArticle>(`/admin/articles/${id}`, input).then(toArticle);
export const deleteArticle = (id: string) => del(`/admin/articles/${id}`);

export const createCategory = (name: string) => post<Category>("/categories", { name });
export const updateCategory = (id: number, name: string) => put<Category>(`/categories/${id}`, { name });
export const deleteCategory = (id: number) => del(`/categories/${id}`);
