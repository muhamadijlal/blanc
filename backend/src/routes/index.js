import { Router } from "express";
import { adminRouter, publicRouter } from "./article.routes.js";
import authRoutes from "./auth.routes.js";
import authorRoutes from "./author.routes.js";
import categoryRoutes from "./category.routes.js";
import { adminRouter as settingsAdminRoutes, publicRouter as settingsPublicRoutes } from "./settings.routes.js";
import statsRoutes from "./stats.routes.js";
import uploadRoutes from "./upload.routes.js";

// Daftar seluruh route API. Semuanya diawali /api (lihat app.js).
const router = Router();

router.get("/health", (_req, res) => res.json({ success: true, data: { status: "ok" } }));

router.use("/auth", authRoutes);
router.use("/author", authorRoutes);
router.use("/categories", categoryRoutes);
router.use("/articles", publicRouter);
router.use("/admin/articles", adminRouter);
router.use("/settings", settingsPublicRoutes);
router.use("/admin/settings", settingsAdminRoutes);
router.use("/admin/stats", statsRoutes);
router.use("/admin/uploads", uploadRoutes);

export default router;
