import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { imageSize } from "image-size";
import { AppError } from "../utils/AppError.js";

/** Folder tempat gambar disimpan: backend/uploads */
export const UPLOAD_DIR = fileURLToPath(new URL("../../uploads", import.meta.url));

// Jenis gambar yang diterima. `magic` = awal isi file yang asli (agar file palsu ditolak).
const TYPES = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { ext: "png", magic: (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) },
  "image/gif": { ext: "gif", magic: (b) => b.subarray(0, 3).toString() === "GIF" },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
};

export const ACCEPTED_TYPES = Object.keys(TYPES);

/** Dimensi wajib thumbnail artikel. Samakan dengan COVER_SIZE di frontend/src/lib/blog.ts */
export const COVER_SIZE = { width: 1280, height: 720 };

function assertCoverSize(buffer) {
  let size;
  try {
    size = imageSize(buffer);
  } catch {
    throw AppError.badRequest("Ukuran gambar tidak bisa dibaca");
  }
  // orientasi EXIF 5-8: foto ditampilkan terputar 90 derajat, jadi lebar dan tinggi bertukar
  const rotated = size.orientation >= 5;
  const width = rotated ? size.height : size.width;
  const height = rotated ? size.width : size.height;
  if (width !== COVER_SIZE.width || height !== COVER_SIZE.height) {
    throw AppError.badRequest(`Thumbnail harus ${COVER_SIZE.width} × ${COVER_SIZE.height} px. Gambar ini ${width} × ${height} px.`);
  }
}

/** Simpan gambar dan kembalikan path publiknya, mis. "/uploads/3f9a….jpg". `isCover` = thumbnail artikel, dimensinya harus pas. */
export async function saveImage(buffer, mime, { isCover = false } = {}) {
  const type = TYPES[mime];
  if (!type || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw AppError.badRequest("Kirim file gambar (JPG, PNG, WebP, atau GIF)");
  }
  if (!type.magic(buffer)) throw AppError.badRequest("Isi file bukan gambar yang valid");
  if (isCover) assertCoverSize(buffer);

  const name = `${crypto.randomBytes(12).toString("hex")}.${type.ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
  return `/uploads/${name}`;
}
