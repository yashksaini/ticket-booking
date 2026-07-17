import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  TbCalendar,
  TbLocation,
  TbLogout2,
  TbMovie,
  TbMovieOff,
  TbTicket,
} from "react-icons/tb";

import { useAppSelector } from "../../hooks/reduxHooks";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { eventApi } from "../../api/event.api";

import type { Event } from "../../types/event";
import { bookingApi } from "../../api/booking.api";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { user } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [bookingModal, setBookingModal] = useState(false);

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
    }).format(new Date(date));

  const bookEvent = async () => {
    try {
      if (!selectedEvent?._id) return;

      setBooking(true);

      const res = await bookingApi.create({
        eventId: selectedEvent._id,
      });

      if (!res.success) {
        throw new Error(res.message);
      }

      toast.success("Event booked successfully");

      setBookingModal(false);
      setSelectedEvent(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setBooking(false);
    }
  };

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);

        const res = await eventApi.events();

        if (!res.data) {
          throw new Error(res.message || "Failed to fetch events");
        }

        setEvents(res.data.events);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    setTimeout(() => {
      navigate("/login");
    }, 500);
  };

  return (
    <div className="w-full min-h-screen bg-surface-muted/10">
      <div className="max-w-2xl mx-auto min-h-screen bg-white border-l border-r border-surface-muted">
        {/* Header */}
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted flex items-center gap-4">
          <div className="flex items-center justify-center md:w-14 w-10 aspect-square rounded-full bg-primary text-white text-2xl">
            <TbMovie />
          </div>

          <div>
            <h1 className="md:text-3xl text-xl font-bold">Available Events</h1>

            <p className="text-foreground-muted text-xs md:text-sm">
              Welcome {user?.email}
            </p>
          </div>
        </div>
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted flex items-center justify-between gap-3">
          <Button
            onClick={() => {
              navigate("/app/bookings");
            }}
          >
            <TbTicket size={18} className="inline-flex mr-2" />
            My Bookings
          </Button>
          <Button
            variant="secondary"
            onClick={() => setLogoutModalOpen(true)}
            className="flex items-center gap-2"
          >
            <TbLogout2 size={18} />
            Logout
          </Button>
        </div>

        {/* Event List */}
        <div>
          {loading ? (
            <div className="h-80 flex flex-col items-center justify-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b border-primary" />
              <p className="text-sm text-foreground-muted">Loading...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="h-80 flex flex-col items-center justify-center gap-3">
              <div className="flex items-center justify-center w-12 aspect-square rounded-full bg-surface-muted">
                <TbMovieOff size={22} />
              </div>

              <p className="text-sm text-foreground-muted">
                No events available
              </p>
            </div>
          ) : (
            events.map((event) => (
              <div
                key={event._id}
                className="border-b border-surface-muted px-6 py-4"
              >
                <h3 className="font-semibold">{event.title}</h3>

                <p className="text-sm text-foreground-muted mt-1">
                  {event.description}
                </p>

                <div className="flex flex-wrap gap-4 mt-3 text-xs text-foreground-muted">
                  <div className="flex items-center gap-2">
                    <TbCalendar />
                    {formatDate(event.date.toString())}
                  </div>

                  <div className="flex items-center gap-2">
                    <TbLocation />
                    {event.location}
                  </div>
                </div>

                <div className="mt-4 flex justify-end  items-center">
                  <Button
                    onClick={() => {
                      setSelectedEvent(event);
                      setBookingModal(true);
                    }}
                    className="flex items-center gap-2"
                  >
                    <TbTicket />
                    Book Event
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Booking Modal */}
        <Modal
          isOpen={bookingModal}
          onClose={() => setBookingModal(false)}
          size="md"
          title="Confirm Booking"
        >
          <div className="space-y-5">
            <p className="text-sm text-foreground-muted">
              Are you sure you want to book this event?
            </p>

            <div className="bg-surface-muted/10 border border-surface-muted rounded-lg p-4">
              <h4 className="font-semibold">{selectedEvent?.title}</h4>

              <p className="text-sm text-foreground-muted mt-1">
                {selectedEvent?.description}
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setBookingModal(false)}
              >
                Cancel
              </Button>

              <Button onClick={bookEvent} disabled={booking}>
                {booking ? "Booking..." : "Confirm Booking"}
              </Button>
            </div>
          </div>
        </Modal>
        {/* Logout Modal */}
        <Modal
          isOpen={logoutModalOpen}
          onClose={() => setLogoutModalOpen(false)}
          size="sm"
          title="Logout"
        >
          <div className="space-y-5">
            <p className="text-foreground-muted">
              Are you sure you want to logout?
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setLogoutModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="danger" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default Dashboard;
