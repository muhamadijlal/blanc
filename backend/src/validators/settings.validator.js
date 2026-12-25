import { z } from "zod";

export const updateSettingsSchema = z
  .object({
    siteName: z.string().trim().min(1, "Nama blog wajib diisi").max(100),
    tagline: z.string().trim().max(200),
    authorRole: z.string().trim().min(1, "Keterangan penulis wajib diisi").max(100),
    authorBio: z.string().trim().max(1000),
    seoDescription: z.string().trim().max(300),
    autosaveMs: z.number().int().min(0).max(3_600_000),
    authorName: z.string().trim().min(1, "Nama penulis wajib diisi").max(100),
    github: z.string().trim().max(100).regex(/^[A-Za-z0-9-]*$/, "Username GitHub hanya huruf, angka, dan tanda hubung"),
    avatar: z.string().regex(/^(\/uploads\/[A-Za-z0-9._-]+)?$/, "Foto harus berasal dari unggahan"), // kosong = hapus foto
    // materi iklan per slot. String kosong = dikosongkan.
    adCreatives: z.record(
      z.string().regex(/^[a-z0-9]+$/),
      z.object({
        image: z.string().regex(/^(\/uploads\/[A-Za-z0-9._-]+)?$/, "Gambar iklan harus berasal dari unggahan").optional(),
        link: z.union([z.literal(""), z.url({ protocol: /^https?$/, message: "Link iklan harus diawali http:// atau https://" }).max(500)]).optional(),
      }),
    ),
    ads: z.record(z.string().regex(/^[a-z0-9]+$/), z.boolean()),
  })
  .partial();
