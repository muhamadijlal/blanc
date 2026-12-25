import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { corsMiddleware } from "./middlewares/cors.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import { apiLimiter } from "./middlewares/rateLimiter.js";
import routes from "./routes/index.js";
import { UPLOAD_DIR } from "./services/upload.service.js";

// Di sini aplikasi dirakit. Urutan middleware penting: dijalankan dari atas ke bawah.
const app = express();

app.use(helmet()); //                       header keamanan standar
app.use(corsMiddleware); //                 izin akses dari frontend
// Gambar unggahan. Frontend (origin lain) boleh menampilkannya lewat <img>.
app.use("/uploads", (_req, res, next) => { res.set("Cross-Origin-Resource-Policy", "cross-origin"); next(); }, express.static(UPLOAD_DIR, { maxAge: "7d" }));
app.use(express.json({ limit: "10mb" })); // membaca body JSON (isi artikel bisa memuat gambar)
app.use(cookieParser()); //                 membaca cookie (refresh token)
app.use("/api", apiLimiter); //             batasi jumlah request
app.use("/api", routes); //                 semua route

app.use(notFoundHandler); // URL tidak dikenal -> 404
app.use(errorHandler); //    harus paling akhir

export default app;
