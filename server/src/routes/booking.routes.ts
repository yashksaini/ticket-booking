import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  bookedByController,
  createBookingController,
  getBookingsOfUserController,
} from "../controllers/booking";

const router = Router();

router.post("/create", authMiddleware, createBookingController);
router.get("/me", authMiddleware, getBookingsOfUserController);
router.get("/:eventId", authMiddleware, bookedByController);

export default router;
