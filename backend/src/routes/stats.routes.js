import { Router } from "express";
import * as controller from "../controllers/stats.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { viewsStatsQuerySchema } from "../validators/stats.validator.js";

// /api/admin/stats (wajib login)
const router = Router();

router.use(requireAuth);
router.get("/views", validate(viewsStatsQuerySchema, "query"), controller.viewsPerDay);

export default router;
