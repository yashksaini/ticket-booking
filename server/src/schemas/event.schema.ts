import { model, Schema } from "mongoose";
import { Event } from "../types/event";

const eventSchema = new Schema<Event>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
  },
  {
    timestamps: true,
  },
);

export const EventModel = model<Event>("Event", eventSchema);
