import { createEventService, getAllEvents } from "../services/event.service";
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
