import { Router } from "express";
import * as controller from "../controllers/settings.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { updateSettingsSchema } from "../validators/settings.validator.js";

// Dibaca publik di /api/settings, diubah admin di /api/admin/settings
export const publicRouter = Router();
publicRouter.get("/", controller.get);

export const adminRouter = Router();
adminRouter.put("/", requireAuth, validate(updateSettingsSchema), controller.update);
