import type { JSONContent } from "@tiptap/core";

// Artikel dan kategori sekarang berasal dari API backend (lihat src/lib/blog.ts).
// File ini hanya berisi tipe dan konstanta tampilan.

export type Status = "draft" | "published" | "inactive";
export type Template = "classic" | "hero" | "split";

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string; // slug kategori ("" bila tanpa kategori)
  categoryName: string;
  tags: string[];
  date: string;
  readMin: number;
  views: number;
  unique: number;
  status: Status;
  seed: number;
  template: Template;
  /** path gambar thumbnail ("/uploads/…"), null = pakai gambar pola bawaan */
  cover: string | null;
  seoTitle: string;
  seoDesc: string;
  /** isi artikel = daftar node dokumen Tiptap (doc.content) */
  body: JSONContent[];
  references: string[];
}

export const initialAds = [
  { id: "ad1", name: "Beranda — banner bawah", size: "1312 × 120", active: true },
  { id: "ad4", name: "Beranda — sebelum “Terbaru”", size: "1312 × 120", active: true },
  { id: "ad2", name: "Artikel — tengah konten", size: "680 × 100", active: true },
  { id: "ad7", name: "Artikel — di bawah cover", size: "680 × 100", active: true },
  { id: "ad5", name: "Artikel — sidebar kanan", size: "300 × 250", active: true },
  { id: "ad3", name: "Artikel — bawah konten", size: "1312 × 120", active: false },
  { id: "ad6", name: "Kategori — bawah daftar", size: "1312 × 120", active: true },
];


export interface Visitor { time: string; referrer: string; device: string; location: string; duration: string; scroll: number }

/** Belum ada pelacakan pengunjung di backend. */
export const allVisitors: Visitor[] = [];
