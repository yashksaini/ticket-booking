import "./config/env";
import { connectDB } from "./config/db";
import "./workers/email.worker";
import { logger } from "./utils/logger";

const startWorker = async () => {
  try {
    await connectDB();

    logger.info("✅ Worker Started");
  } catch (error) {
    console.error("Failed to start worker", error);
    process.exit(1);
  }
};

startWorker();
