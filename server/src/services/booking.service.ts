import { emailQueue } from "../queues/email.queue";
import { BookingModel } from "../schemas/booking.schema";
import { EventModel } from "../schemas/event.schema";
import { UserModel } from "../schemas/users.schema";
import { AppError } from "../utils/ApiError";
import { logger } from "../utils/logger";
import { sendMail } from "./email/email.service";
import { bookingConfirmationTemplate } from "./email/templates/bookingConfirmation.template";

export const bookEventAndSendEmail = async ({
  userId,
  eventId,
}: {
  userId: string;
  eventId: string;
}) => {
  const booking = await BookingModel.create({ userId, eventId });
  const user = await UserModel.findById(userId).lean();
  if (!user) {
    throw new AppError("User not found", 404);
  }
  const event = await EventModel.findById(eventId).lean();
  if (!event) {
    throw new AppError("Event not found", 404);
  }
  await emailQueue.add(
    "send-booking-id",
    {
      bookingId: String(booking._id),
      userEmail: user.email,
      userName: user.name,
      eventTitle: event.title,
    },
    {
      attempts: 3,

      backoff: {
        type: "exponential",
        delay: 2000,
      },
    },
  );
  // const bookingHTMLFromTemplate = bookingConfirmationTemplate({
  //   name: user.name,
  //   bookingId: String(booking._id),
  //   userEmail: user.email,
  //   eventTitle: event.title,
  // });
  // const emailSent = await sendMail({
  //   to: user.email,
  //   subject: `You have booked ${event.title}`,
  //   html: bookingHTMLFromTemplate,
  // });

  // if (emailSent.success) {
  //   await BookingModel.findByIdAndUpdate(booking._id, {
  //     emailSent: true,
  //   });
  // } else {
  //   logger.error("Email not sent", { bookingId: booking._id });
  // }
  return booking;
};
