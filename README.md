# Blanc

> Tulisan di atas kanvas putih.

Blanc adalah platform blog pribadi: situs pembaca publik dan dasbor admin **Blanc Studio** dengan editor blok bergaya Notion. Proyek ini **UI saja** (data dummy, tanpa backend), siap dipakai sebagai fondasi atau dihubungkan ke API sendiri.

**Versi:** 0.1.0 · **Lisensi:** pribadi · **Bahasa antarmuka:** Indonesia

## Fitur

**Situs publik**
- Beranda dengan hero, grid asimetris, daftar "Paling banyak dibaca", dan banyak slot iklan.
- Halaman artikel 3 kolom (penulis, isi, daftar isi aktif), progress baca, referensi, artikel terkait.
- Pencarian cepat (Ctrl K) berbasis Fuse.js, filter kategori, tiga template artikel (klasik, hero, split).
- Gambar sampul dan ilustrasi dihasilkan secara generatif (SVG deterministik per seed), tanpa aset eksternal.

**Blanc Studio (admin)**
- Dasbor, statistik (grafik dengan sumbu X/Y), kategori, iklan, profil, dan pengaturan (termasuk interval simpan otomatis).
- Tabel artikel bergaya DataTable: checkbox, sortir, aksi massal, pagination, badge status berwarna.
- Editor Tiptap: slash menu, handle blok seret, toolbar kanvas, callout, galeri, slider, embed, referensi, blok kode berwarna ala VS Code, simpan otomatis setelah idle, pratinjau desktop/mobile.

## Teknologi

React 19 · Vite 6 · TypeScript (strict) · Tailwind CSS v4 · shadcn/ui (Radix) · Tiptap 2 · Motion · React Router 7 · Fuse.js · Sonner · Lucide.
Font: Archivo (judul), Geist dan Geist Mono (isi dan UI), dimuat lokal lewat `@fontsource`.

## Prasyarat

- Node.js 20 atau lebih baru
- npm 10 atau lebih baru

## Menjalankan secara lokal

```bash
git clone https://github.com/muhamadijlal/blanc.git
cd blanc
npm ci
npm run dev        # http://localhost:5173
```

### Akun demo

Buka `/admin/login` dan pakai akun berikut (tersedia juga tombol "Isi otomatis"):

| Email | Kata sandi |
| --- | --- |
| `demo@blanc.id` | `blanc123` |

Sesi hanya disimpan di `localStorage` peramban. Ini bukan autentikasi sungguhan.

## Build produksi

```bash
npm run build      # type-check (tsc) lalu bundel ke dist/
npm run preview    # uji hasil build di http://localhost:4173
```

Hasilnya berupa situs statis di folder `dist/`.

## Deploy

Karena memakai routing sisi klien (`BrowserRouter`), server wajib mengarahkan semua path yang tidak cocok file ke `index.html` (SPA fallback).

### Nginx

```nginx
server {
  listen 80;
  server_name blanc.example.com;
  root /var/www/blanc/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location ~* \.(?:js|css|woff2|svg|png|jpg|webp)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
}
```

Alur deploy server sendiri:

```bash
npm ci && npm run build
rsync -a --delete dist/ user@server:/var/www/blanc/dist/
```

Pasang HTTPS dengan `certbot --nginx -d blanc.example.com`.

### Netlify / Cloudflare Pages

- Build command: `npm run build`
- Publish directory: `dist`
- Berkas `public/_redirects` sudah memuat aturan fallback SPA.

### Vercel

Framework preset **Vite**. Tambahkan `vercel.json` bila perlu:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

### Docker

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
RUN printf 'server { listen 80; root /usr/share/nginx/html; location / { try_files $uri /index.html; } }' > /etc/nginx/conf.d/default.conf
```

```bash
docker build -t blanc . && docker run -d -p 8080:80 blanc
```

## Struktur proyek

```
src/
  components/
    admin/       komponen dasbor (StatCard, LineChart, Pager, Menu)
    blog/        komponen situs publik (ImageBox, Art generatif, kartu, iklan)
    editor/      editor Tiptap (toolbar, slash menu, handle blok, pratinjau)
    ui/          komponen shadcn/ui
  data/          data dummy dan konten artikel (articles.ts, content.ts)
  layouts/       PublicLayout, AdminLayout
  lib/           util, pengaturan, iklan, hook
  pages/         halaman publik dan admin
```

## Data dan penyimpanan lokal

Semua data berasal dari `src/data/`. Preferensi dan draf disimpan di `localStorage`:
`blanc_auth`, `blanc_draft`, `blanc_profile`, `blanc_ads`, `blanc_autosave_ms`, `blanc_recent_search`.
Hapus kunci tersebut (atau data situs) untuk mengatur ulang ke kondisi awal.

## Menghubungkan ke backend

1. Ganti ekspor di `src/data/articles.ts` dengan pemanggilan API (mis. TanStack Query).
2. Ganti `isAuthed()` di `src/layouts/AdminLayout.tsx` dengan pemeriksaan sesi sungguhan.
3. Kirim dokumen editor (JSON Tiptap) ke API pada fungsi simpan di `src/pages/admin/EditorPage.tsx`.

## Catatan

- Folder `dist/` dan `node_modules/` tidak dimasukkan ke repositori.
- Bundel utama masih besar karena Tiptap dan highlight.js; pecah dengan `build.rollupOptions.output.manualChunks` bila perlu.
