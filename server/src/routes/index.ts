import { Router } from "express";
import authRoutes from "./auth.routes";
import eventRoutes from "./event.routes";
import { generalApiRateLimit } from "../middlewares/ratelimit.middleware";
const router = Router();
router.use(generalApiRateLimit);

router.use("/auth", authRoutes);
router.use("/events", eventRoutes);

export default router;
