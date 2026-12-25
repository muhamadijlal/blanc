import { z } from "zod";

const status = z.enum(["draft", "published", "inactive"]);
const template = z.enum(["classic", "hero", "split"]);

// Satu blok isi artikel (paragraf, gambar, kode, dst). Isinya beragam, jadi hanya `type` yang diwajibkan.
const block = z.looseObject({ type: z.string().min(1) });

const articleFields = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi").max(255),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")
    .max(200),
  excerpt: z.string().trim().max(1000),
  category: z.string().nullable(), // slug kategori
  tags: z.array(z.string().trim().min(1)).max(20),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  readMin: z.number().int().min(1).max(999),
  status,
  template,
  cover: z.string().regex(/^\/uploads\/[A-Za-z0-9._-]+$/, "Cover harus berasal dari unggahan").nullable(), // path gambar hasil unggah
  seoTitle: z.string().trim().max(255),
  seoDesc: z.string().trim().max(500),
  seed: z.number().int().min(0),
  body: z.array(block),
  references: z.array(z.string()),
});

/** Saat membuat artikel, hanya judul yang wajib. Sisanya punya nilai bawaan. */
export const createArticleSchema = articleFields
  .partial()
  .required({ title: true })
  .transform((data) => ({
    excerpt: "",
    category: null,
    tags: [],
    date: new Date().toISOString().slice(0, 10),
    readMin: 1,
    status: "draft",
    template: "classic",
    cover: null,
    seoTitle: "",
    seoDesc: "",
    seed: Math.floor(Math.random() * 1000),
    body: [],
    references: [],
    ...data,
  }));

/** Saat mengubah artikel, semua kolom opsional: hanya yang dikirim yang diubah. */
export const updateArticleSchema = articleFields.partial();

const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(10);

export const publicListQuerySchema = z.object({
  page,
  limit,
  category: z.string().optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(["latest", "popular"]).default("latest"), // popular = views terbanyak
});

export const adminListQuerySchema = publicListQuerySchema.extend({
  status: status.optional(),
});

export const slugParamSchema = z.object({ slug: z.string().min(1) });
