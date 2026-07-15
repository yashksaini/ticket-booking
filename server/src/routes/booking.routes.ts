import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { createBookingController } from "../controllers/booking";

const router = Router();

router.post("/create", authMiddleware, createBookingController);

export default router;
