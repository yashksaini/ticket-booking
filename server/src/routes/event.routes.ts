import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeMiddleware } from "../middlewares/authorize.middleware";
import {
  createEventController,
  deleteEventController,
  getAllEventsController,
  getEventDetailsController,
} from "../controllers/event";

const router = Router();

router.post(
  "/create",
  authMiddleware,
  authorizeMiddleware("admin"),
  createEventController,
);

router.get("/", getAllEventsController);

router.delete(
  "/:eventId",
  authMiddleware,
  authorizeMiddleware("admin"),
  deleteEventController,
);

router.get("/:eventId", getEventDetailsController);

export default router;
