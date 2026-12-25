import { query } from "../config/database.js";

const pad = (n) => String(n).padStart(2, "0");
const toDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * Jumlah views per hari untuk `days` hari terakhir (hari ini paling akhir).
 * Hari tanpa views tetap muncul dengan angka 0, supaya grafik tidak bolong.
 */
export async function viewsPerDay({ days, articleId }) {
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));

  const rows = await query(
    `SELECT viewed_on AS day, COUNT(*) AS views
       FROM article_views
      WHERE viewed_on >= ? ${articleId ? "AND article_id = ?" : ""}
      GROUP BY viewed_on`,
    articleId ? [toDay(since), articleId] : [toDay(since)],
  );
  const byDay = new Map(rows.map((r) => [r.day, Number(r.views)]));

  return Array.from({ length: days }, (_, i) => {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const date = toDay(d);
    return { date, views: byDay.get(date) ?? 0 };
  });
}
