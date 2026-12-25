import { query } from "../config/database.js";

// Nilai awal. Dipakai seeder dan sebagai cadangan bila barisnya belum ada di tabel.
export const DEFAULT_SETTINGS = {
  site_name: "Blanc",
  tagline: "Tulisan di atas kanvas putih.",
  author_role: "Penulis", // keterangan di bawah nama penulis, mis. "Fullstack Web Developer"
  author_bio: "Menulis apa pun yang sedang berputar di kepala. Tidak ada jadwal, tidak ada tema tunggal.",
  seo_description: "Blanc: blog pribadi, tulisan di atas kanvas putih.",
  autosave_ms: "30000",
  "ad:ad3": "0", // slot iklan yang mati secara bawaan; slot lain aktif kecuali diubah
};

// nama di API (camelCase) -> key di tabel
const FIELDS = {
  siteName: "site_name",
  tagline: "tagline",
  authorRole: "author_role",
  authorBio: "author_bio",
  seoDescription: "seo_description",
  autosaveMs: "autosave_ms",
};

/** Semua pengaturan sebagai satu objek untuk frontend. `ads` = { ad1: true, ad3: false, ... } */
export async function getAll() {
  const rows = await query("SELECT `key`, value FROM settings");
  const stored = { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };

  const result = { ads: {}, adCreatives: {} };
  for (const [name, key] of Object.entries(FIELDS)) result[name] = stored[key];
  result.autosaveMs = Number(result.autosaveMs);
  for (const [key, value] of Object.entries(stored)) {
    if (key.startsWith("ad:")) result.ads[key.slice(3)] = value === "1";
    // materi iklan per slot: gambar banner dan link tujuan
    const creative = key.match(/^ad_(image|link):(.+)$/);
    if (creative) (result.adCreatives[creative[2]] ??= { image: null, link: null })[creative[1]] = value || null;
  }
  return result;
}

const save = (key, value) =>
  query("INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)", [key, String(value)]);

/** Simpan sebagian pengaturan. Nama dan GitHub penulis disimpan di tabel users. */
export async function update({ ads, adCreatives, authorName, github, avatar, ...fields }) {
  for (const [name, value] of Object.entries(fields)) await save(FIELDS[name], value);
  for (const [id, active] of Object.entries(ads ?? {})) await save(`ad:${id}`, active ? "1" : "0");

  for (const [id, { image, link }] of Object.entries(adCreatives ?? {})) {
    if (image !== undefined) await save(`ad_image:${id}`, image);
    if (link !== undefined) await save(`ad_link:${id}`, link);
  }

  if (authorName !== undefined || github !== undefined || avatar !== undefined) {
    const [user] = await query("SELECT id, name, github, avatar FROM users ORDER BY id LIMIT 1");
    if (user) {
      await query("UPDATE users SET name = ?, github = ?, avatar = ? WHERE id = ?", [
        authorName ?? user.name,
        github === undefined ? user.github : github || null,
        avatar === undefined ? user.avatar : avatar || null,
        user.id,
      ]);
    }
  }
  return getAll();
}
