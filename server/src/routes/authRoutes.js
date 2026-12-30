import { Router } from "express";
import { getCurrentUser, login, register } from "../controllers/authController.js";
import { requireLogin } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireLogin, getCurrentUser);

export default router;
