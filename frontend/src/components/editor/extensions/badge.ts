import { Mark, getMarkRange, mergeAttributes, type Range } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import type { Selection } from "@tiptap/pm/state";

export interface BadgeColors { bg: string; color: string }

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    badge: {
      /** jadikan teks terpilih badge, atau kembalikan jadi teks biasa */
      toggleBadge: () => ReturnType;
      /** ubah warna semua badge yang tersentuh kursor atau seleksi */
      setBadgeColors: (colors: Partial<BadgeColors>) => ReturnType;
      /** hapus gaya semua badge yang tersentuh kursor atau seleksi (teks tetap ada) */
      removeBadge: () => ReturnType;
    };
  }
}

/** Warna siap pakai: baris pertama lembut, baris kedua pekat. */
export const BADGE_PRESETS: Array<BadgeColors & { name: string }> = [
  { name: "Abu-abu", bg: "#e5e5e5", color: "#262626" },
  { name: "Merah", bg: "#fee2e2", color: "#b91c1c" },
  { name: "Oranye", bg: "#ffedd5", color: "#c2410c" },
  { name: "Kuning", bg: "#fef3c7", color: "#92400e" },
  { name: "Hijau", bg: "#dcfce7", color: "#166534" },
  { name: "Biru", bg: "#dbeafe", color: "#1d4ed8" },
  { name: "Ungu", bg: "#ede9fe", color: "#6d28d9" },
  { name: "Pink", bg: "#fce7f3", color: "#be185d" },
  { name: "Hitam pekat", bg: "#171717", color: "#ffffff" },
  { name: "Merah pekat", bg: "#dc2626", color: "#ffffff" },
  { name: "Oranye pekat", bg: "#c2410c", color: "#ffffff" },
  { name: "Kuning pekat", bg: "#facc15", color: "#422006" },
  { name: "Hijau pekat", bg: "#15803d", color: "#ffffff" },
  { name: "Biru pekat", bg: "#2563eb", color: "#ffffff" },
  { name: "Ungu pekat", bg: "#7c3aed", color: "#ffffff" },
  { name: "Pink pekat", bg: "#db2777", color: "#ffffff" },
];
export const DEFAULT_BADGE: BadgeColors = { bg: "#dbeafe", color: "#1d4ed8" };

/** hanya terima #rrggbb, karena nilainya dipasang sebagai CSS di halaman publik */
const hex = (value: unknown, fallback: string) => (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback);

const markOf = (node?: PMNode | null) => node?.marks.find((m) => m.type.name === "badge");

/** Semua badge (utuh) yang tersentuh kursor atau seleksi, termasuk saat kursor tepat di tepinya. */
export function findBadges(doc: PMNode, { from, to, empty, $from }: Selection): Array<Range & BadgeColors> {
  const found: Array<Range & BadgeColors> = [];
  const add = (pos: number, node?: PMNode | null) => {
    const mark = markOf(node);
    const range = mark && getMarkRange(doc.resolve(pos), mark.type, mark.attrs);
    if (range && !found.some((f) => f.from === range.from)) found.push({ ...range, bg: mark.attrs.bg, color: mark.attrs.color });
  };
  if (!empty) doc.nodesBetween(from, to, (node, pos) => { if (node.isText) add(pos, node); });
  else if (markOf($from.nodeBefore)) add(from - 1, $from.nodeBefore);
  else add(from, $from.nodeAfter);
  return found;
}

/** Label kecil berwarna di dalam teks */
export const Badge = Mark.create({
  name: "badge",
  priority: 1100, // paling luar, supaya badge tidak terpotong oleh tebal/tautan di dalamnya
  keepOnSplit: false, // Enter setelah badge: baris baru kembali teks biasa
  exitable: true, // panah kanan di ujung baris: keluar dari badge
  addAttributes: () => ({
    bg: { default: DEFAULT_BADGE.bg, parseHTML: (el) => hex(el.getAttribute("data-bg"), DEFAULT_BADGE.bg) },
    color: { default: DEFAULT_BADGE.color, parseHTML: (el) => hex(el.getAttribute("data-color"), DEFAULT_BADGE.color) },
  }),
  parseHTML: () => [{ tag: "span.badge" }],
  renderHTML({ mark, HTMLAttributes }) {
    const bg = hex(mark.attrs.bg, DEFAULT_BADGE.bg);
    const color = hex(mark.attrs.color, DEFAULT_BADGE.color);
    const { bg: _bg, color: _color, ...rest } = HTMLAttributes;
    return ["span", mergeAttributes(rest, { class: "badge", "data-bg": bg, "data-color": color, style: `background-color: ${bg}; color: ${color}` }), 0];
  },
  addCommands() {
    return {
      toggleBadge: () => ({ commands }) => commands.toggleMark(this.name),
      setBadgeColors: (colors) => ({ tr, dispatch }) => {
        const badges = findBadges(tr.doc, tr.selection);
        if (dispatch) badges.forEach(({ from, to, bg, color }) => tr.addMark(from, to, this.type.create({ bg, color, ...colors })));
        return badges.length > 0;
      },
      removeBadge: () => ({ tr, dispatch }) => {
        const badges = findBadges(tr.doc, tr.selection);
        if (dispatch) { badges.forEach(({ from, to }) => tr.removeMark(from, to, this.type)); tr.removeStoredMark(this.type); }
        return badges.length > 0;
      },
    };
  },
});
