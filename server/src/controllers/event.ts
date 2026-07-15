import { EventModel } from "../schemas/event.schema";
import {
  createEventService,
  getAllEvents,
  getEventWithId,
} from "../services/event.service";
import { catchAsync } from "../utils/catchAsync";
import { createEventSchema } from "../validations/event.validation";

export const createEventController = catchAsync(async (req, res) => {
  const body = createEventSchema.parse(req.body);

  const event = await createEventService(body);
  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: {
      event: event,
    },
  });
});

export const getAllEventsController = catchAsync(async (req, res) => {
  const events = await getAllEvents();
  res.status(200).json({
    success: true,
    message: "Events fetched successfully",
    data: {
      events: events,
    },
  });
});

export const getEventDetailsController = catchAsync(async (req, res) => {
  const { eventId } = req.params;
  const event = getEventWithId(eventId as string);

  res.status(200).json({
    success: true,
    message: "Event fetched successfully",
    data: {
      event: event,
    },
  });
});

export const deleteEventController = catchAsync(async (req, res) => {
  const { eventId } = req.params;

  await EventModel.deleteOne({ _id: eventId });

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
  });
});
