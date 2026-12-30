import { Router } from "express";
import { createOrder, getOrder } from "../controllers/orderController.js";
import { requireCustomer, requireLogin } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", requireLogin, requireCustomer, createOrder);
router.get("/:id", requireLogin, requireCustomer, getOrder);

export default router;
