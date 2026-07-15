import type { EventPayload, EventResponse } from "../types/event";
import { handleApi, type ApiResponse } from "./apiHandler";
import { axiosClient } from "./axiosClient";

export const eventApi = {
  create: (payload: EventPayload): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.post("/events/create", payload)),

  events: (): Promise<ApiResponse<EventResponse>> =>
    handleApi(axiosClient.get("/events")),

  delete: (eventId: string): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.delete(`/events/${eventId}`)),

  details: (eventId: string): Promise<ApiResponse<EventResponse>> =>
    handleApi(axiosClient.get(`/events/${eventId}`)),
};
