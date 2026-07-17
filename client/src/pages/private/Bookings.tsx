import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  TbArrowLeft,
  TbCalendar,
  TbCheck,
  TbClock,
  TbLocation,
  TbMovie,
  TbMovieOff,
} from "react-icons/tb";

import { bookingApi } from "../../api/booking.api";
import type { Booking } from "../../types/booking";
import { eventApi } from "../../api/event.api";
import type { Event } from "../../types/event";
import { useNavigate } from "react-router-dom";

type BookingWithEvent = Booking & {
  event?: Event;
};

const Bookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const formatDate = (date: string | Date) =>
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
    }).format(new Date(date));

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);

        const res = await bookingApi.me();

        if (!res.data) {
          throw new Error(res.message || "Failed to fetch bookings");
        }

        const eventsRes = await eventApi.events();

        const eventsMap = new Map(
          (eventsRes.data?.events || []).map((event) => [event._id, event]),
        );

        const mappedBookings = res.data.bookings.map((booking) => ({
          ...booking,
          event: eventsMap.get(booking.eventId),
        }));

        setBookings(mappedBookings);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  return (
    <div className="w-full min-h-screen bg-surface-muted/10">
      <div className="max-w-2xl mx-auto min-h-screen bg-white border-l border-r border-surface-muted">
        {/* Header */}
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted flex items-center gap-4 sticky top-0 bg-white z-10">
          <div
            className="flex items-center justify-center md:w-14 w-10 aspect-square rounded-full bg-primary text-white text-2xl cursor-pointer"
            onClick={() => {
              navigate("/");
            }}
          >
            <TbArrowLeft />
          </div>

          <div>
            <h1 className="md:text-3xl text-xl font-bold">My Bookings</h1>

            <p className="text-foreground-muted text-xs md:text-sm">
              View all your booked events
            </p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="h-80 flex flex-col items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b border-primary" />

            <p className="text-sm text-foreground-muted">Loading...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="h-80 flex flex-col items-center justify-center gap-3">
            <div className="flex items-center justify-center w-12 aspect-square rounded-full bg-surface-muted">
              <TbMovieOff size={22} />
            </div>

            <p className="text-sm text-foreground-muted">No bookings found</p>
          </div>
        ) : (
          <div>
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="border-b border-surface-muted px-4 md:px-6 py-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <TbMovie size={18} />

                      <h3 className="font-semibold truncate">
                        {booking.event?.title || "Unknown Event"}
                      </h3>
                    </div>

                    {booking.event?.description && (
                      <p className="text-sm text-foreground-muted mt-1 line-clamp-2">
                        {booking.event.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-4 mt-3 text-xs text-foreground-muted">
                      {booking.event?.date && (
                        <div className="flex items-center gap-2">
                          <TbCalendar size={14} />
                          <span>{formatDate(booking.event.date)}</span>
                        </div>
                      )}

                      {booking.event?.location && (
                        <div className="flex items-center gap-2">
                          <TbLocation size={14} />
                          <span>{booking.event.location}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-foreground-muted">
                        Booked on {formatDate(booking.createdAt)}
                      </span>

                      {booking.emailSent ? (
                        <div className="flex items-center gap-2 rounded-full bg-green-100 text-green-700 px-3 py-1 text-xs font-medium">
                          <TbCheck size={14} />
                          Email Sent
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 rounded-full bg-yellow-100 text-yellow-700 px-3 py-1 text-xs font-medium">
                          <TbClock size={14} />
                          Processing Email
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
