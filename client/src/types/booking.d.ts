import type { Event } from "./event";

export type BookingPayload = { eventId: string };

export type BookedBy = {
  _id: string;
  name: string;
  email: string;
};

export type BookedByResponse = {
  bookedBy: BookedBy[];
  event: Event;
};

export type Booking = {
  _id: string;
  userId: string;
  eventId: string;
  emailSent: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type BookingsResponse = {
  bookings: Booking[];
};
