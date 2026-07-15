import { Types } from "mongoose";

export type Booking = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  eventId: Types.ObjectId;
  emailSent: boolean;
  createdAt: Date;
  updatedAt: Date;
};
