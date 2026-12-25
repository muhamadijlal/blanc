import express, { Router } from "express";
import * as controller from "../controllers/upload.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { ACCEPTED_TYPES } from "../services/upload.service.js";

// /api/admin/uploads (wajib login). File dikirim langsung sebagai body, Content-Type = jenis gambarnya.
const router = Router();

router.post("/", requireAuth, express.raw({ type: ACCEPTED_TYPES, limit: "5mb" }), controller.upload);

export default router;
