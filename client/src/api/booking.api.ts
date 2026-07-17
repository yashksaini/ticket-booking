import type {
  BookedByResponse,
  BookingPayload,
  BookingsResponse,
} from "../types/booking";
import { handleApi, type ApiResponse } from "./apiHandler";
import { axiosClient } from "./axiosClient";

export const bookingApi = {
  create: (payload: BookingPayload): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.post("/bookings/create", payload)),

  me: (): Promise<ApiResponse<BookingsResponse>> =>
    handleApi(axiosClient.get("/bookings/me")),

  bookedBy: (eventId: string): Promise<ApiResponse<BookedByResponse>> =>
    handleApi(axiosClient.get(`/bookings/${eventId}`)),
};
