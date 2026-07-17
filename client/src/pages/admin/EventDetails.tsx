import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  TbArrowLeft,
  TbCalendar,
  TbLocation,
  TbMail,
  TbMovie,
  TbUser,
  TbUsers,
} from "react-icons/tb";
import { toast } from "sonner";

import { bookingApi } from "../../api/booking.api";
import type { BookedByResponse } from "../../types/booking";

const EventDetails = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState<BookedByResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
    }).format(new Date(date));

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        if (!eventId) return;

        setLoading(true);

        const res = await bookingApi.bookedBy(eventId);

        if (!res.data) {
          throw new Error(res.message || "Failed to fetch event details");
        }

        setData(res.data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [eventId]);

  return (
    <div className="w-full min-h-screen bg-surface-muted/10">
      <div className="max-w-2xl mx-auto border-r border-l border-surface-muted min-h-screen bg-white">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-surface-muted">
          <div className="px-4 md:px-6 py-4 flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="cursor-pointer rounded-lg p-2 hover:bg-surface-muted/20 transition"
            >
              <TbArrowLeft size={22} />
            </button>

            <div className="flex items-center justify-center md:w-14 w-10 aspect-square rounded-full bg-primary text-white text-2xl">
              <TbMovie />
            </div>

            <div>
              <h1 className="md:text-3xl text-xl font-bold">Event Details</h1>

              <p className="text-foreground-muted md:text-base text-xs">
                View event bookings
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b border-primary" />
            <p className="text-sm text-foreground-muted">Loading...</p>
          </div>
        ) : !data ? (
          <div className="h-96 flex items-center justify-center">
            <p className="text-foreground-muted">Event not found</p>
          </div>
        ) : (
          <>
            {/* Event Info */}
            <div className="border-b border-surface-muted px-4 md:px-6 py-5">
              <h2 className="text-xl font-semibold">{data.event.title}</h2>

              <p className="text-sm text-foreground-muted mt-2">
                {data.event.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-foreground-muted">
                <div className="flex items-center gap-2">
                  <TbCalendar size={16} />
                  <span>{formatDate(data.event.date.toString())}</span>
                </div>

                <div className="flex items-center gap-2">
                  <TbLocation size={16} />
                  <span>{data.event.location}</span>
                </div>
              </div>
            </div>

            {/* Booking Count */}
            <div className="px-4 md:px-6 py-4 border-b border-surface-muted bg-surface-muted/10">
              <div className="flex items-center gap-2">
                <TbUsers size={18} />
                <span className="font-medium">
                  {data.bookedBy.length} Booking
                  {data.bookedBy.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            {/* Users List */}
            {data.bookedBy.length === 0 ? (
              <div className="h-80 flex items-center justify-center">
                <p className="text-foreground-muted">No bookings yet</p>
              </div>
            ) : (
              <div>
                {data.bookedBy.map((user) => (
                  <div
                    key={user._id}
                    className="border-b border-surface-muted px-4 md:px-6 py-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 aspect-square rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <TbUser size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate">{user.name}</p>

                        <div className="mt-1 flex items-center gap-2 text-sm text-foreground-muted">
                          <TbMail size={14} />
                          <span className="truncate">{user.email}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EventDetails;
