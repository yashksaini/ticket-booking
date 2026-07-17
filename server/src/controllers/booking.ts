import { BookingModel } from "../schemas/booking.schema";
import { EventModel } from "../schemas/event.schema";
import { UserModel } from "../schemas/users.schema";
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

export const getBookingsOfUserController = catchAsync(async (req, res) => {
  const { userId } = (req as any).user;
  const bookings = await BookingModel.find({ userId });
  res.status(200).json({
    success: true,
    message: "Bookings fetched successfully",
    data: {
      bookings: bookings,
    },
  });
});

export const bookedByController = catchAsync(async (req, res) => {
  const { eventId } = req.params;

  const eventDetails = await EventModel.find({ _id: eventId });
  if (eventDetails.length === 0) {
    res.status(404).json({
      success: false,
      message: "Event not found",
    });
    return;
  }
  const bookings = await BookingModel.find({ eventId });
  const userIds = bookings.map((booking) => booking.userId);

  const users = await UserModel.find({ _id: { $in: userIds } }).select(
    "_id name email",
  );
  const bookedBy = users.map((user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
  }));
  res.status(200).json({
    success: true,
    message: "Booked by fetched successfully",
    data: {
      bookedBy: bookedBy,
      event: eventDetails[0],
    },
  });
});
