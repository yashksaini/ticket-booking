import type { BookingPayload } from "../types/booking";
import { handleApi, type ApiResponse } from "./apiHandler";
import { axiosClient } from "./axiosClient";

export const bookingApi = {
  create: (payload: BookingPayload): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.post("/bookings/create", payload)),
};
