import { Worker } from "bullmq";
import { EmailJobData } from "../types/email-job";
import { logger } from "../utils/logger";
import { bookingConfirmationTemplate } from "../services/email/templates/bookingConfirmation.template";
import { sendMail } from "../services/email/email.service";
import { BookingModel } from "../schemas/booking.schema";
import { bullRedisConnection } from "../config/bullmq";

export const emailWorker = new Worker(
  "email-queue",
  async (job) => {
    const { bookingId, userEmail, userName, eventTitle } =
      job.data as EmailJobData;
    logger.info("Processing Job", bookingId);
    const booking = await BookingModel.findById(bookingId)
      .select({ emailSent: 1, _id: 0 })
      .lean();

    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.emailSent) {
      logger.info("Email already sent", bookingId);
      return;
    }

    const bookingHTMLFromTemplate = bookingConfirmationTemplate({
      name: userName,
      bookingId: String(bookingId),
      userEmail,
      eventTitle,
    });
    const emailSent = await sendMail({
      to: userEmail,
      subject: `You have booked ${eventTitle}`,
      html: bookingHTMLFromTemplate,
    });
    if (!emailSent.success) {
      throw new Error(emailSent.error || "Failed to send email");
    }

    await BookingModel.findByIdAndUpdate(bookingId, {
      emailSent: true,
    });

    logger.info("Email Sent", bookingId);
  },
  {
    connection: bullRedisConnection,
  },
);

emailWorker.on("completed", (job) => {
  logger.info("Job Completed", job.id);
});

emailWorker.on("failed", (job, err) => {
  logger.error("Job Failed", {
    jobId: job?.id,
    attempt: job?.attemptsMade,
    maxAttempts: job?.opts.attempts,
    error: err.message,
  });
});
