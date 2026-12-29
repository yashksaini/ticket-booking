import { EventList } from "../../components/EventList";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TbCheck,
  TbLogout2,
  TbTicket,
} from "react-icons/tb";
import { toast } from "sonner";
import { bookingApi } from "../../api/booking.api";
import { eventApi } from "../../api/event.api";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import { logout } from "../../store/slices/authSlice";
import type { Event } from "../../types/event";

const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

const Dashboard = () => {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const [events, setEvents] = useState<Event[]>([]);
  const [bookedIds, setBookedIds] = useState<string[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [query, setQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [booking, setBooking] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    if (status !== "loading") return;
    let active = true;
    const load = async () => {
      try {
        const [result, history] = await Promise.all([
          eventApi.events(),
          bookingApi.me().catch(() => null),
        ]);
        if (!active) return;
        setEvents(result.data.events);
        if (history) {
          setBookedIds(history.data.bookings.map((item) => item.eventId));
        } else {
          toast.error("Could not check your existing bookings.");
        }
        setStatus("ready");
      } catch {
        if (active) setStatus("error");
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [status]);

  const bookEvent = async () => {
    if (!selectedEvent || booking) return;
    setBooking(true);
    try {
      const eventId = selectedEvent._id;
      const result = await bookingApi.create({ eventId });
      if (!result.success) throw new Error(result.message || "Booking failed");
      setBookedIds((ids) => [...ids, eventId]);
      setSelectedEvent(null);
      toast.success("Event booked successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  const closeBooking = () => {
    if (!booking) setSelectedEvent(null);
  };

  return (
    <div className="mx-auto min-h-dvh max-w-2xl border-zinc-200 bg-white text-zinc-900 sm:border-x [&_button]:rounded-sm [&_button]:shadow-none">
      <header className="border-b border-zinc-200 bg-white">
        <nav className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <div className="mr-auto flex items-center gap-2 font-semibold tracking-tight">
            <img src="/ticket.svg" alt="" width="30" height="30" />
            <span className="max-sm:sr-only">Ticket Booking</span>
          </div>
          <Link
            to="/app/bookings"
            className="flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:underline"
          >
            <TbTicket size={20} /> My Bookings
          </Link>
          <div className="flex items-center gap-2 border-l border-zinc-300 pl-3 sm:pl-4">
            <span
              className="grid size-8 place-items-center rounded-sm bg-zinc-100 text-sm font-semibold text-zinc-700"
              title={user?.email}
            >
              {user?.name.charAt(0).toUpperCase()}
            </span>
            <span className="hidden max-w-24 truncate text-sm font-medium sm:block">
              {user?.name}
            </span>
            <button
              aria-label="Log out"
              title="Log out"
              onClick={() => setLogoutOpen(true)}
              className="cursor-pointer rounded-sm p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <TbLogout2 size={20} />
            </button>
          </div>
        </nav>
      </header>

      <main>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-6 sm:px-6 sm:pt-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Explore events
          </h1>
        </div>
        <EventList
          events={events}
          status={status}
          query={query}
          onSearch={setQuery}
          onRetry={() => setStatus("loading")}
          renderActions={(event) =>
            bookedIds.includes(event._id) ? (
              <Link
                to="/app/bookings"
                className="flex items-center gap-2 py-2 text-sm font-medium text-emerald-700 hover:underline"
              >
                <TbCheck size={18} /> Booked
              </Link>
            ) : (
              <Button
                onClick={() => setSelectedEvent(event)}
                className="flex items-center justify-center gap-2 whitespace-nowrap max-sm:flex-1"
              >
                <TbTicket size={18} /> Book event
              </Button>
            )
          }
        />
      </main>

      <Modal
        isOpen={!!selectedEvent}
        onClose={closeBooking}
        size="sm"
        title="Confirm booking"
      >
        {selectedEvent && (
          <div className="space-y-5">
            <div className="space-y-1 border border-zinc-200 bg-indigo-50 p-4 text-sm wrap-anywhere">
              <h3 className="text-lg font-semibold">{selectedEvent.title}</h3>
              <p>{fullDate.format(new Date(selectedEvent.date))}</p>
              <p>{selectedEvent.location}</p>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={closeBooking}
                disabled={booking}
              >
                Cancel
              </Button>
              <Button onClick={bookEvent} disabled={booking}>
                {booking ? "Booking…" : "Confirm booking"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        size="sm"
        title="Log out"
      >
        <p className="mb-5 text-sm text-slate-600">
          Are you sure you want to log out?
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setLogoutOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => dispatch(logout())}>
            Log out
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
