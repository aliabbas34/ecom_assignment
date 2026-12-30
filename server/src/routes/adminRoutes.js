import { Router } from "express";
import { getAdminWelcome } from "../controllers/adminController.js";
import { requireAdmin, requireLogin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", requireLogin, requireAdmin, getAdminWelcome);

export default router;
