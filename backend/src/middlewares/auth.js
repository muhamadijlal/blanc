import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

/** Pasang di route yang hanya boleh diakses admin. Header: `Authorization: Bearer <token>` */
export function requireAuth(req, _res, next) {
  const header = req.headers.authorization ?? "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw AppError.unauthorized("Token tidak ditemukan");
  }

  try {
    const payload = jwt.verify(token, env.jwt.secret);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    throw AppError.unauthorized("Token tidak valid atau sudah kedaluwarsa");
  }
}

/**
 * Seperti requireAuth, tapi tidak menolak request tanpa token.
 * Kalau token valid, `req.user` diisi. Dipakai untuk route publik yang perlu tahu apakah pengirimnya admin.
 */
export function optionalAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme === "Bearer" && token) {
    try {
      const payload = jwt.verify(token, env.jwt.secret);
      req.user = { id: payload.sub, email: payload.email };
    } catch {
      // token salah/kedaluwarsa: anggap pengunjung biasa
    }
  }
  next();
}
