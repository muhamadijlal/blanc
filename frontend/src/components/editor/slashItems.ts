import type { Editor, Range } from "@tiptap/core";
import { AlertCircle, CheckSquare, Code2, Columns3, GalleryHorizontal, Heading1, Heading2, Heading3, Image as ImageIcon, LayoutGrid, Link2, List, ListOrdered, Megaphone, Minus, Pilcrow, Quote, Rows3, BookMarked, type LucideIcon } from "lucide-react";

export interface SlashItem {
  title: string;
  hint: string;
  keywords: string;
  icon: LucideIcon;
  run: (editor: Editor, range: Range) => void;
}

const readFile = (file: File) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(file); });

const pickImage = (editor: Editor) => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = async () => {
    const f = input.files?.[0];
    if (!f) return;
    const src = await readFile(f);
    editor.chain().focus().insertContent({ type: "imageBlock", attrs: { src, caption: f.name.replace(/\.[^.]+$/, "") } }).run();
  };
  input.click();
};

const gallery = (variant: string) => (e: Editor, r: Range) =>
  e.chain().focus().deleteRange(r).insertContent({ type: "mediaGroup", attrs: { kind: "gallery", variant } }).run();

export const slashItems: SlashItem[] = [
  { title: "Teks", hint: "Paragraf biasa", keywords: "text paragraf p", icon: Pilcrow, run: (e, r) => e.chain().focus().deleteRange(r).setParagraph().run() },
  { title: "Judul 1", hint: "Judul besar", keywords: "h1 heading judul", icon: Heading1, run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 1 }).run() },
  { title: "Judul 2", hint: "Judul bagian", keywords: "h2 heading judul", icon: Heading2, run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 2 }).run() },
  { title: "Judul 3", hint: "Sub-judul", keywords: "h3 heading judul", icon: Heading3, run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 3 }).run() },
  { title: "Kutipan", hint: "Quote dengan garis tebal", keywords: "quote kutipan", icon: Quote, run: (e, r) => e.chain().focus().deleteRange(r).setBlockquote().run() },
  { title: "Callout", hint: "Kotak catatan", keywords: "callout catatan info", icon: AlertCircle, run: (e, r) => e.chain().focus().deleteRange(r).insertContent({ type: "callout", content: [{ type: "paragraph" }] }).run() },
  { title: "Daftar poin", hint: "Bullet list", keywords: "bullet list daftar ul", icon: List, run: (e, r) => e.chain().focus().deleteRange(r).toggleBulletList().run() },
  { title: "Daftar angka", hint: "Numbered list", keywords: "numbered ol angka", icon: ListOrdered, run: (e, r) => e.chain().focus().deleteRange(r).toggleOrderedList().run() },
  { title: "To-do", hint: "Daftar centang", keywords: "todo task centang", icon: CheckSquare, run: (e, r) => e.chain().focus().deleteRange(r).toggleTaskList().run() },
  { title: "Pembatas", hint: "Garis pemisah", keywords: "divider hr garis pembatas", icon: Minus, run: (e, r) => e.chain().focus().deleteRange(r).setHorizontalRule().run() },
  { title: "Kode", hint: "Blok kode", keywords: "code kode", icon: Code2, run: (e, r) => e.chain().focus().deleteRange(r).setCodeBlock().run() },
  { title: "Gambar", hint: "Unggah, seret, atau tempel", keywords: "image gambar foto", icon: ImageIcon, run: (e, r) => { e.chain().focus().deleteRange(r).run(); pickImage(e); } },
  { title: "Slider", hint: "Gambar geser", keywords: "slider carousel", icon: GalleryHorizontal, run: (e, r) => e.chain().focus().deleteRange(r).insertContent({ type: "mediaGroup", attrs: { kind: "slider" } }).run() },
  { title: "Gallery 1 besar + 2", hint: "Satu besar, dua kecil", keywords: "gallery galeri hero", icon: LayoutGrid, run: gallery("hero") },
  { title: "Gallery 2 kolom", hint: "Dua gambar sejajar", keywords: "gallery galeri dua 2", icon: Rows3, run: gallery("two") },
  { title: "Gallery 3 kolom", hint: "Tiga gambar sejajar", keywords: "gallery galeri tiga 3", icon: Columns3, run: gallery("three") },
  { title: "Gallery masonry", hint: "Susunan tidak seragam", keywords: "gallery galeri masonry", icon: LayoutGrid, run: gallery("masonry") },
  { title: "Embed / Tautan", hint: "Kartu tautan", keywords: "embed link tautan url", icon: Link2, run: (e, r) => e.chain().focus().deleteRange(r).insertContent({ type: "embed" }).run() },
  { title: "Referensi", hint: "Daftar rujukan bernomor", keywords: "referensi sumber rujukan", icon: BookMarked, run: (e, r) => e.chain().focus().deleteRange(r).insertContent({ type: "references" }).run() },
  { title: "Slot iklan", hint: "Tempatkan iklan di sini", keywords: "iklan ads slot", icon: Megaphone, run: (e, r) => e.chain().focus().deleteRange(r).insertContent({ type: "adBlock" }).run() },
];

export const filterSlash = (q: string) => {
  const s = q.trim().toLowerCase();
  return s ? slashItems.filter((i) => (i.title + " " + i.keywords).toLowerCase().includes(s)) : slashItems;
};
