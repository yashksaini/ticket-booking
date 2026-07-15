import { model, Schema } from "mongoose";
import { Booking } from "../types/booking";

const bookingSchema = new Schema<Booking>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    emailSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export const BookingModel = model<Booking>("Booking", bookingSchema);
