import IORedis from "ioredis";
import { logger } from "../utils/logger";

export const bullRedisConnection = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

bullRedisConnection.on("error", (err) => {
  logger.error("IORedis Error", err);
});

bullRedisConnection.on("connect", () => {
  logger.info("✅ BullMQ Redis Connected");
});
