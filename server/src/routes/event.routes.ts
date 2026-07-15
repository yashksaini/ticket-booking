import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeMiddleware } from "../middlewares/authorize.middleware";
import {
  createEventController,
  getAllEventsController,
} from "../controllers/event";

const router = Router();

router.post(
  "/create",
  authMiddleware,
  authorizeMiddleware("admin"),
  createEventController,
);

router.get(
  "/",
  authMiddleware,
  authorizeMiddleware("admin"),
  getAllEventsController,
);

export default router;
