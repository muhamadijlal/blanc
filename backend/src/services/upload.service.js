import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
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

/** Simpan gambar dan kembalikan path publiknya, mis. "/uploads/3f9a….jpg". */
export async function saveImage(buffer, mime) {
  const type = TYPES[mime];
  if (!type || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw AppError.badRequest("Kirim file gambar (JPG, PNG, WebP, atau GIF)");
  }
  if (!type.magic(buffer)) throw AppError.badRequest("Isi file bukan gambar yang valid");

  const name = `${crypto.randomBytes(12).toString("hex")}.${type.ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
  return `/uploads/${name}`;
}
