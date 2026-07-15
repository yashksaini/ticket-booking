import { Router } from "express";
import authRoutes from "./auth.routes";
import eventRoutes from "./event.routes";
import bookingRoutes from "./booking.routes";
import { generalApiRateLimit } from "../middlewares/ratelimit.middleware";
const router = Router();
router.use(generalApiRateLimit);

router.use("/auth", authRoutes);
router.use("/events", eventRoutes);
router.use("/bookings", bookingRoutes);

export default router;
