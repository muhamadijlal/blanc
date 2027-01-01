<div align="center">

![Blanc, blog pribadi bertema kanvas putih](docs/cover.png)

# Blanc — Blog Pribadi

**Tulisan di atas kanvas putih.**
Platform blog pribadi dengan situs pembaca yang tenang dan dasbor *Blanc Studio* berisi editor blok bergaya Notion. Terdiri dari `frontend/` (React) dan `backend/` (Node.js + Express + MySQL). Frontend masih memakai data dummy; API sudah tersedia di `backend/`.

![Versi](https://img.shields.io/badge/versi-0.1.0-0a0a0a?style=for-the-badge&labelColor=404040)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=white&labelColor=0a0a0a)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=0a0a0a)
![Tiptap](https://img.shields.io/badge/Tiptap-2-0a0a0a?style=for-the-badge&labelColor=404040)
![Vite](https://img.shields.io/badge/Vite-6-a78bfa?style=for-the-badge&logo=vite&logoColor=white&labelColor=0a0a0a)
![Bahasa](https://img.shields.io/badge/bahasa-Indonesia-e11d48?style=for-the-badge&labelColor=0a0a0a)

[![Deploy dengan Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmuhamadijlal%2Fblanc)

</div>

---

## Sorotan

| | Fitur | Keterangan |
|---|---|---|
| ✍️ | **Editor blok** | Tiptap dengan slash menu, handle blok yang bisa diseret, toolbar kanvas, bagian dua kolom, tabel, badge berwarna, callout, galeri, slider, embed, referensi, dan blok kode berwarna ala VS Code. |
| 💾 | **Simpan otomatis** | Draf tersimpan setelah beberapa detik tidak mengetik. Jedanya bisa diatur di pengaturan admin. |
| 👁️ | **Pratinjau** | Lihat tulisan seperti pembaca, dalam tampilan desktop atau mobile. |
| 🗂️ | **Tabel artikel** | Checkbox, sortir, aksi massal, badge status berwarna, dan pagination. |
| 📈 | **Statistik** | Grafik views dengan sumbu X dan Y, tooltip, daftar per artikel, dan tabel pengunjung. |
| 🎨 | **Gambar generatif** | Cover dan ilustrasi dibuat kode (SVG deterministik per seed). Tidak ada aset gambar eksternal. |
| 🔎 | **Pencarian cepat** | Palet pencarian `Ctrl K` yang memakai API backend, dengan riwayat pencarian. |
| 📰 | **Tiga template** | Artikel tampil klasik, hero, atau split. |
| 📢 | **Slot iklan** | Beberapa slot di beranda, kategori, dan artikel, bisa dinyalakan dari admin. |
| 🌀 | **Transisi halus** | Skeleton saat memuat, animasi masuk, dan perpindahan menu yang bergeser mulus. |
| ♿ | **Aksesibel** | Mendukung `prefers-reduced-motion`, fokus keyboard terlihat, dan label ARIA. |
| 🇮🇩 | **Bahasa Indonesia** | Seluruh teks antarmuka dan konten contoh berbahasa Indonesia. |

## Tampilan

| Beranda | Halaman artikel |
|---|---|
| ![Beranda](docs/cover.png) | ![Artikel](docs/artikel.png) |

| Dasbor | Tabel artikel |
|---|---|
| ![Dasbor](docs/dashboard.png) | ![Tabel artikel](docs/artikel-admin.png) |

## Isi aplikasi

| Area | Halaman | Isi |
|---|---|---|
| Publik | **Beranda** | Hero artikel terbaru, grid terbaru, daftar paling banyak dibaca, slot iklan |
| Publik | **Kategori** | Daftar tulisan per kategori |
| Publik | **Artikel** | Tiga kolom (penulis, isi, daftar isi aktif), progress baca, referensi, tulisan terkait |
| Publik | **Tentang** | Profil penulis |
| Admin | **Dasbor** | Kartu ringkasan, grafik 30 hari, tulisan terpopuler |
| Admin | **Artikel** | Tabel data, filter status dan kategori, aksi massal |
| Admin | **Editor** | Kanvas penuh dengan toolbar, pengaturan tulisan, dan pratinjau |
| Admin | **Statistik, Kategori, Iklan, Profil, Pengaturan** | Pengelolaan blog |

### Login

Buka `/admin/login` dan masuk dengan akun admin dari seeder backend (`backend/database/seeders/01_users.js`). Login memakai access token (JWT) di memori dan refresh token di cookie `httpOnly`.

## Teknologi

| Lapisan | Pilihan |
|---|---|
| UI | React 19, React Router 7 |
| Gaya | Tailwind CSS 4 (token tema lewat `@theme`), shadcn/ui (Radix) |
| Editor | Tiptap 2, lowlight (penyorot kode) |
| Animasi | Motion |
| Pencarian | API backend (`?q=`) |
| Notifikasi | Sonner |
| Build | Vite 6, TypeScript strict |
| Font | Archivo, Geist, Geist Mono (`@fontsource`) |
| Hosting | Vercel |

## Memulai

Project ini punya dua folder: `frontend/` (situs & dasbor) dan `backend/` (REST API, lihat [backend/README.md](backend/README.md)). Jalankan backend lebih dulu (lihat [backend/README.md](backend/README.md)), lalu frontend dari `frontend/`. Alamat API diatur lewat `VITE_API_URL` (lihat `frontend/.env.example`, bawaan `http://localhost:4000/api`).

Prasyarat: **Node.js 20 atau lebih baru**.

```bash
git clone https://github.com/muhamadijlal/blanc.git
cd blanc/frontend
npm install
npm run dev       # http://localhost:5173
```

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan dengan hot reload |
| `npm run build` | Cek tipe (`tsc`), lalu build produksi ke folder `dist/` |
| `npm run preview` | Menjalankan hasil build secara lokal |

## Deploy ke Vercel

Atur **Root Directory** ke `frontend`. Konfigurasi sudah tersedia di `frontend/vercel.json` (framework Vite, output `dist`, dan fallback SPA ke `index.html`).

**Lewat dashboard**

1. Buka [vercel.com/new](https://vercel.com/new) dan impor repo ini.
2. Biarkan pengaturan bawaan: Framework **Vite**, Build `npm run build`, Output `dist`.
3. Klik **Deploy**. Setiap push ke `main` akan men-deploy ulang secara otomatis.

**Lewat CLI**

```bash
npm i -g vercel
vercel --prod
```

**Hosting lain**

Karena memakai routing sisi klien, server harus mengarahkan semua path yang bukan file ke `index.html`.

- *Netlify / Cloudflare Pages:* build `npm run build`, publish `dist`. Berkas `public/_redirects` sudah berisi aturan fallback.
- *Nginx:*

  ```nginx
  location / { try_files $uri $uri/ /index.html; }
  ```

## Struktur proyek

```text
frontend/   # kode di bawah ini
backend/    # REST API Express + MySQL
```

Isi `frontend/`:

```text
src/
├─ components/
│  ├─ admin/            # StatCard, LineChart, Pager, Menu, Modal
│  ├─ blog/             # ImageBox, Art (gambar generatif), kartu, iklan, blok artikel
│  ├─ editor/           # EditorToolbar, SlashMenu, BlockHandle, BubbleToolbar, pratinjau
│  └─ ui/               # komponen shadcn/ui
├─ data/
│  ├─ articles.ts       # metadata artikel, kategori, statistik, iklan
│  └─ content.ts        # judul, ringkasan, isi, dan referensi tiap artikel
├─ layouts/             # PublicLayout, AdminLayout
├─ lib/                 # util, pengaturan, iklan, hook
├─ pages/               # halaman publik dan admin
└─ index.css            # token tema, animasi, gaya editor
public/_redirects       # fallback SPA untuk Netlify / Cloudflare Pages
docs/                   # tangkapan layar untuk README
```

## Cara kerja singkat

- **Gambar tanpa aset.** `Art` memakai generator angka acak berbasis seed untuk menyusun SVG dari palet pilihan. Seed yang sama selalu menghasilkan gambar yang sama.
- **Data dari API.** Artikel dan kategori diambil lewat `src/lib/blog.ts` (klien HTTP di `src/lib/api.ts`). Isi artikel disimpan sebagai dokumen Tiptap di database.
- **Penyimpanan lokal.** Draf dan preferensi ada di `localStorage`: `blanc_draft` (draf tulisan baru), `blanc_profile`, `blanc_recent_search`. Pengaturan blog (nama, bio, SEO, foto penulis, autosave, slot iklan) tersimpan di tabel `settings` dan `users`, bukan di browser. Hapus kuncinya untuk kembali ke kondisi awal.

## Mengubah konten

Teks artikel ada di `src/data/content.ts` (judul, ringkasan, blok isi, referensi). Metadata seperti kategori, tanggal, dan status ada di `src/data/articles.ts`. Mengubahnya tidak memerlukan perubahan komponen.

## Menghubungkan ke backend

1. Ganti ekspor di `src/data/articles.ts` dengan pemanggilan API.
2. Ganti `isAuthed()` di `src/layouts/AdminLayout.tsx` dengan pemeriksaan sesi sungguhan.
3. Kirim dokumen editor (JSON Tiptap) ke API pada fungsi simpan di `src/pages/admin/EditorPage.tsx`.

## Catatan

Bundel utama cukup besar karena Tiptap dan penyorot kode. Pecah dengan `build.rollupOptions.output.manualChunks` bila perlu. Repositori ini belum memiliki lisensi sumber terbuka, sehingga semua hak dicadangkan sampai pemilik menentukan lain.

## Riwayat rilis

### v0.1.0
- Rilis pertama: situs publik, dasbor Blanc Studio, dan editor blok Tiptap.
- Akun demo, gambar generatif, dan 11 artikel contoh.
- Simpan otomatis yang bisa diatur, pratinjau desktop dan mobile.
- Siap deploy ke Vercel.

---
<div align="center">

![Blanc](docs/cover.png)

**Blanc** · Tulisan di atas kanvas putih.

</div>
