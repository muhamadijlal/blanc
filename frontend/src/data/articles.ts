export type Block =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "callout"; label: string; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "code"; text: string; lang?: string }
  | { type: "image"; seed: number; caption: string; width?: "normal" | "wide" | "full" }
  | { type: "gallery"; variant: "two" | "three" | "masonry" | "hero"; seeds: number[]; caption?: string }
  | { type: "slider"; seeds: number[]; caption?: string }
  | { type: "ad" }
  | { type: "divider" };

export type Status = "draft" | "published" | "inactive";
export type Template = "classic" | "hero" | "split";

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string; // slug kategori
  tags: string[];
  date: string;
  readMin: number;
  views: number;
  unique: number;
  status: Status;
  seed: number;
  template: Template;
  body: Block[];
  references: string[];
}

export const author = {
  name: "Muhammad",
  bio: "Menulis apa pun yang sedang berputar di kepala. Tidak ada jadwal, tidak ada tema tunggal.",
};

import { content } from "./content";

const base: Array<Omit<Article, "title" | "excerpt" | "body" | "references" | "seed">> = [
  { id: "a1", slug: "antarmuka-yang-tenang", category: "desain", tags: ["desain", "minimalis", "ui"], date: "2026-12-07", readMin: 8, views: 2310, unique: 1688, status: "published", template: "classic", },
  { id: "a2", slug: "menulis-untuk-diri-sendiri", category: "refleksi", tags: ["menulis", "refleksi"], date: "2026-12-04", readMin: 6, views: 1284, unique: 902, status: "published", template: "hero", },
  { id: "a3", slug: "berhenti-pakai-folder", category: "produktivitas", tags: ["catatan", "produktivitas"], date: "2026-11-27", readMin: 5, views: 842, unique: 611, status: "published", template: "split", },
  { id: "a4", slug: "proyek-sampingan-gagal", category: "refleksi", tags: ["proyek", "refleksi"], date: "2026-11-08", readMin: 7, views: 960, unique: 704, status: "published", template: "classic", },
  { id: "a5", slug: "editor-teks-seperti-kertas", category: "teknologi", tags: ["editor", "teknologi"], date: "2026-10-22", readMin: 6, views: 540, unique: 402, status: "published", template: "classic", },
  { id: "a6", slug: "tiga-hari-tanpa-sinyal", category: "perjalanan", tags: ["perjalanan"], date: "2026-10-15", readMin: 9, views: 430, unique: 330, status: "published", template: "hero", },
  { id: "a9", slug: "tipografi-tidak-mengganggu", category: "desain", tags: ["tipografi", "desain"], date: "2026-10-05", readMin: 6, views: 710, unique: 520, status: "published", template: "classic", },
  { id: "a10", slug: "rutinitas-menulis-pagi", category: "produktivitas", tags: ["menulis", "rutinitas"], date: "2026-09-28", readMin: 4, views: 390, unique: 301, status: "published", template: "classic", },
  { id: "a11", slug: "alat-yang-saya-pakai", category: "teknologi", tags: ["alat", "teknologi"], date: "2026-09-14", readMin: 5, views: 505, unique: 380, status: "published", template: "classic", },
  { id: "a7", slug: "jurnal-suara", category: "ide", tags: ["ide"], date: "2026-12-06", readMin: 3, views: 0, unique: 0, status: "draft", template: "classic", },
  { id: "a8", slug: "catatan-membaca-desember", category: "buku", tags: ["buku"], date: "2026-12-01", readMin: 4, views: 120, unique: 96, status: "inactive", template: "classic", },
];

export const articles: Article[] = base.map((a) => ({ ...a, ...content[a.id], seed: Number(a.id.slice(1)) * 10 }));

export const publishedArticles = articles
  .filter((a) => a.status === "published")
  .sort((a, b) => b.date.localeCompare(a.date));

export const popularArticles = [...publishedArticles].sort((a, b) => b.views - a.views);

export const categories = [
  { slug: "desain", name: "Desain" },
  { slug: "teknologi", name: "Teknologi" },
  { slug: "produktivitas", name: "Produktivitas" },
  { slug: "refleksi", name: "Refleksi" },
  { slug: "buku", name: "Buku" },
  { slug: "ide", name: "Ide" },
  { slug: "perjalanan", name: "Perjalanan" },
];

export const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug;

/** data grafik 30 hari terakhir (dummy, deterministik) */
export const viewsSeries = Array.from({ length: 30 }, (_, i) => {
  const base = 120 + Math.sin(i / 3) * 40 + i * 3;
  return Math.round(base + ((i * 37) % 23));
});

export const visitors = [
  { time: "07 Des, 09:14", referrer: "google.com", device: "Mobile · Chrome", location: "Jakarta, ID", duration: "6m 12d", scroll: 92 },
  { time: "07 Des, 08:41", referrer: "Langsung", device: "Desktop · Safari", location: "Bandung, ID", duration: "4m 03d", scroll: 78 },
  { time: "06 Des, 21:20", referrer: "x.com", device: "Mobile · Safari", location: "Surabaya, ID", duration: "1m 48d", scroll: 41 },
  { time: "06 Des, 18:05", referrer: "google.com", device: "Desktop · Chrome", location: "Singapura, SG", duration: "7m 30d", scroll: 100 },
  { time: "06 Des, 11:52", referrer: "news.ycombinator.com", device: "Desktop · Firefox", location: "Kuala Lumpur, MY", duration: "3m 15d", scroll: 66 },
  { time: "05 Des, 22:33", referrer: "Langsung", device: "Tablet · Safari", location: "Yogyakarta, ID", duration: "2m 09d", scroll: 55 },
];

export const initialAds = [
  { id: "ad1", name: "Beranda — banner bawah", size: "1312 × 120", active: true },
  { id: "ad4", name: "Beranda — sebelum “Terbaru”", size: "1312 × 120", active: true },
  { id: "ad2", name: "Artikel — tengah konten", size: "680 × 100", active: true },
  { id: "ad7", name: "Artikel — di bawah cover", size: "680 × 100", active: true },
  { id: "ad5", name: "Artikel — sidebar kanan", size: "300 × 250", active: true },
  { id: "ad3", name: "Artikel — bawah konten", size: "1312 × 120", active: false },
  { id: "ad6", name: "Kategori — bawah daftar", size: "1312 × 120", active: true },
];

/** daftar pengunjung contoh yang lebih panjang (untuk pagination) */
export const allVisitors = Array.from({ length: 27 }, (_, i) => {
  const b = visitors[i % visitors.length];
  const day = 7 - Math.floor(i / 3);
  const h = String((9 + i * 5) % 24).padStart(2, "0"), m = String((14 + i * 17) % 60).padStart(2, "0");
  return { ...b, time: `${String(Math.max(1, day)).padStart(2, "0")} Des, ${h}:${m}`, scroll: Math.min(100, 30 + ((i * 23) % 71)) };
});
