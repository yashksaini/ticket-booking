import { BookingModel } from "../schemas/booking.schema";
import { bookEventAndSendEmail } from "../services/booking.service";
import { catchAsync } from "../utils/catchAsync";
import { createBookingSchema } from "../validations/booking.validation";

export const createBookingController = catchAsync(async (req, res) => {
  const { eventId } = createBookingSchema.parse(req.body);
  const { userId } = (req as any).user;

  const existingBooking = await BookingModel.findOne({
    userId,
    eventId,
  });
  if (existingBooking) {
    res.status(400).json({
      success: false,
      message: "You have already booked this event",
    });
    return;
  }

  const booking = await bookEventAndSendEmail({ userId, eventId });
  res.status(201).json({
    success: true,
    message: "Booking created successfully",
    data: {
      booking: booking,
    },
  });
});
