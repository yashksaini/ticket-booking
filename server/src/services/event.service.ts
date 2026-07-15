import { EventModel } from "../schemas/event.schema";
import { CreateEventInput } from "../validations/event.validation";

export const createEventService = async (payload: CreateEventInput) => {
  const event = await EventModel.create({
    title: payload.title,
    description: payload.description,
    location: payload.location,
    date: new Date(payload.date),
  });

  return event;
};

export const getAllEvents = async () => {
  const events = await EventModel.find();
  return events;
};

export const getEventWithId = async (id: string) => {
  const event = await EventModel.find({ _id: id });

  return event;
};
