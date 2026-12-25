import { Router } from "express";
import * as controller from "../controllers/author.controller.js";

const router = Router();

router.get("/", controller.getAuthor);

export default router;
