import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TbArrowLeft,
  TbCalendarEvent,
  TbCheck,
  TbClock,
  TbMapPin,
  TbSearch,
  TbTicket,
} from "react-icons/tb";
import { bookingApi } from "../../api/booking.api";
import { eventApi } from "../../api/event.api";
import type { Booking } from "../../types/booking";
import type { Event } from "../../types/event";

type BookingWithEvent = Booking & { event?: Event };

const eventDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });
const bookingDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function BookingRow({ booking }: { booking: BookingWithEvent }) {
  const { event, createdAt, emailSent } = booking;

  return (
    <li className="border-b border-zinc-200 px-4 py-5 wrap-anywhere sm:px-6">
      <h2 className="text-lg leading-snug font-semibold tracking-tight sm:text-xl">
        {event?.title || "Event details unavailable"}
      </h2>
      {event && (
        <>
          <div className="mt-3 space-y-1.5 text-sm font-medium text-zinc-700">
            <time className="flex items-start gap-2" dateTime={new Date(event.date).toISOString()}>
              <TbCalendarEvent aria-hidden size={18} className="shrink-0 text-indigo-600" />
              {eventDate.format(new Date(event.date))}
            </time>
            <p className="flex items-start gap-2">
              <TbMapPin aria-hidden size={18} className="shrink-0 text-indigo-600" />
              {event.location}
            </p>
          </div>
          <p className="mt-3 text-sm leading-6 text-zinc-600">{event.description}</p>
        </>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-zinc-600">
          Booked on {bookingDate.format(new Date(createdAt))}
        </span>
        {emailSent ? (
          <span className="flex items-center gap-1.5 font-medium text-emerald-700">
            <TbCheck aria-hidden size={16} /> Email sent
          </span>
        ) : (
          <span className="flex items-center gap-1.5 font-medium text-amber-800">
            <TbClock aria-hidden size={16} /> Email pending
          </span>
        )}
      </div>
    </li>
  );
}

export default function Bookings() {
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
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
        const events = new Map(catalog.data.events.map((event) => [event._id, event]));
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
  const results = bookings.filter(({ event }) =>
    !search || [event?.title, event?.location].some((value) =>
      value?.toLowerCase().includes(search),
    ),
  );

  return (
    <div className="mx-auto min-h-dvh max-w-2xl border-zinc-200 bg-white text-zinc-900 sm:border-x">
      <nav className="border-b border-zinc-200 px-4 py-4 sm:px-6">
        <Link
          to="/app/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:underline"
        >
          <TbArrowLeft aria-hidden size={18} /> Explore events
        </Link>
      </nav>
      <main>
        <header className="border-b border-zinc-200 px-4 pt-6 pb-5 sm:px-6 sm:pt-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My bookings</h1>
          {status === "ready" && bookings.length > 0 && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <label className="relative flex min-w-0 flex-1 items-center sm:max-w-md">
                <TbSearch aria-hidden className="absolute left-3 text-zinc-500" size={18} />
                <input
                  type="search"
                  aria-label="Search events or locations"
                  placeholder="Search events or locations"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-sm border border-zinc-300 py-2 pr-3 pl-10 text-sm focus:outline-indigo-600"
                />
              </label>
              <span aria-live="polite" className="text-xs text-zinc-600 tabular-nums sm:text-sm">
                {search && `${results.length} of `}{bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
              </span>
            </div>
          )}
        </header>

        {status === "loading" ? (
          <p role="status" className="py-16 text-center text-zinc-500">Loading bookings…</p>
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
          <div role="status" className="flex flex-col items-center gap-3 py-16 text-sm text-zinc-600">
            <TbTicket aria-hidden size={30} />
            {search ? (
              <>
                <p>No matching bookings</p>
                <button className="cursor-pointer text-indigo-700 hover:underline" onClick={() => setQuery("")}>
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p>No bookings yet</p>
                <Link to="/app/dashboard" className="font-medium text-indigo-700 hover:underline">
                  Browse events
                </Link>
              </>
            )}
          </div>
        ) : (
          <ul>
            {results.map((booking) => (
              <BookingRow key={booking._id} booking={booking} />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
