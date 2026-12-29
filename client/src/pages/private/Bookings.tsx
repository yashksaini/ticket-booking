import { EventTicket } from "../../components/EventTicket";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TbArrowLeft,
  TbCheck,
  TbClock,
  TbSearch,
  TbTicket,
} from "react-icons/tb";
import { bookingApi } from "../../api/booking.api";
import { eventApi } from "../../api/event.api";
import type { Booking } from "../../types/booking";
import type { Event } from "../../types/event";

type BookingWithEvent = Booking & { event?: Event };

const bookingDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function BookingRow({ booking }: { booking: BookingWithEvent }) {
  const { event, createdAt, emailSent } = booking;

  return (
    <li>
      <EventTicket event={event}>
        <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-zinc-600">
            Booked on {bookingDate.format(new Date(createdAt))}
          </span>
          {emailSent ? (
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">
              <TbCheck aria-hidden size={16} /> Email sent
            </span>
          ) : (
            <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-1 font-semibold text-amber-800">
              <TbClock aria-hidden size={16} /> Email pending
            </span>
          )}
        </div>
      </EventTicket>
    </li>
  );
}

export default function Bookings() {
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (status !== "loading") return;
    let active = true;

    const load = async () => {
      try {
        const [history, catalog] = await Promise.all([
          bookingApi.me(),
          eventApi.events(),
        ]);
        if (!active) return;
        const events = new Map(
          catalog.data.events.map((event) => [event._id, event]),
        );
        setBookings(
          history.data.bookings.map((booking) => ({
            ...booking,
            event: events.get(booking.eventId),
          })),
        );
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

  const search = query.trim().toLowerCase();
  const results = bookings.filter(
    ({ event }) =>
      !search ||
      [event?.title, event?.location].some((value) =>
        value?.toLowerCase().includes(search),
      ),
  );

  return (
    <div className="ticket-page">
      <nav>
        <Link
          to="/app/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:underline"
        >
          <TbArrowLeft aria-hidden size={18} /> Explore events
        </Link>
      </nav>
      <main>
        <header className="mb-5">
          <div className="ticket-banner">
            <h1>My bookings</h1>
          </div>
          {status === "ready" && bookings.length > 0 && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <label className="relative flex min-w-0 flex-1 items-center">
                <TbSearch
                  aria-hidden
                  className="absolute left-3 text-zinc-500"
                  size={18}
                />
                <input
                  type="search"
                  aria-label="Search events or locations"
                  placeholder="Search events or locations"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full"
                />
              </label>
              <span
                aria-live="polite"
                className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-semibold text-indigo-800 tabular-nums"
              >
                {search && `${results.length} of `}
                {bookings.length}{" "}
                {bookings.length === 1 ? "booking" : "bookings"}
              </span>
            </div>
          )}
        </header>

        {status === "loading" ? (
          <p role="status" className="py-16 text-center text-zinc-500">
            Loading bookings…
          </p>
        ) : status === "error" ? (
          <div role="alert" className="space-y-3 py-16 text-center text-sm">
            <p>Couldn’t load your bookings.</p>
            <button
              className="cursor-pointer font-medium text-indigo-700 hover:underline"
              onClick={() => setStatus("loading")}
            >
              Try again
            </button>
          </div>
        ) : results.length === 0 ? (
          <div
            role="status"
            className="flex flex-col items-center gap-3 py-16 text-sm text-zinc-600"
          >
            <TbTicket aria-hidden size={30} />
            {search ? (
              <>
                <p>No matching bookings</p>
                <button
                  className="cursor-pointer text-indigo-700 hover:underline"
                  onClick={() => setQuery("")}
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p>No bookings yet</p>
                <Link
                  to="/app/dashboard"
                  className="font-medium text-indigo-700 hover:underline"
                >
                  Browse events
                </Link>
              </>
            )}
          </div>
        ) : (
          <ul className="ticket-list">
            {results.map((booking) => (
              <BookingRow key={booking._id} booking={booking} />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
