import { z } from "zod";

export const viewsStatsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
  articleId: z.coerce.number().int().positive().optional(), // kosong = semua artikel
});
