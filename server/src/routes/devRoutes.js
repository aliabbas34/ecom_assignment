import { Router } from "express";
import { addCoins } from "../controllers/devController.js";
import { requireCustomer, requireLogin } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/coins", requireLogin, requireCustomer, addCoins);

export default router;
