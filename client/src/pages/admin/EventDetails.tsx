import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  TbArrowLeft,
  TbCalendarEvent,
  TbMail,
  TbMapPin,
  TbSearch,
  TbUsers,
} from "react-icons/tb";
import { bookingApi } from "../../api/booking.api";
import type { BookedByResponse } from "../../types/booking";

const dateLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });

function Attendees({ users }: { users: BookedByResponse["bookedBy"] }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const results = users.filter(({ name, email }) =>
    [name, email].some((value) => value.toLowerCase().includes(search)),
  );

  return (
    <section aria-labelledby="attendees">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <h2 id="attendees" className="flex items-center gap-2 text-lg font-semibold">
          <TbUsers aria-hidden size={20} className="text-indigo-600" />
          Attendees
          <span aria-live="polite" className="text-sm font-medium text-zinc-500 tabular-nums">
            {search && `${results.length} of `}{users.length}
          </span>
        </h2>
        {users.length > 0 && (
          <label className="relative flex items-center">
            <TbSearch aria-hidden size={17} className="absolute left-3 text-zinc-500" />
            <input
              type="search"
              aria-label="Search attendees by name or email"
              placeholder="Search by name or email"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-sm border border-zinc-300 py-2 pr-3 pl-9 text-sm focus:outline-indigo-600 sm:w-64"
            />
          </label>
        )}
      </div>
      {results.length === 0 ? (
        <p role="status" className="py-16 text-center text-sm text-zinc-500">
          {search ? "No matching attendees" : "No bookings yet"}
        </p>
      ) : (
        <ul>
          {results.map(({ id, name, email }) => (
            <li key={id} className="flex items-center gap-3 border-b border-zinc-200 px-4 py-4 sm:px-6">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center bg-indigo-50 text-sm font-semibold text-indigo-700">
                {name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 wrap-anywhere">
                <p className="font-semibold">{name}</p>
                <a
                  href={`mailto:${email}`}
                  className="mt-1 flex items-start gap-1.5 text-sm text-zinc-600 hover:text-indigo-700 hover:underline"
                >
                  <TbMail aria-hidden size={16} className="mt-0.5 shrink-0" />
                  {email}
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function EventContent({ eventId }: { eventId: string }) {
  const [data, setData] = useState<BookedByResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (error) return;
    let active = true;
    const load = async () => {
      try {
        const result = await bookingApi.bookedBy(eventId);
        if (!result.data) throw new Error(result.message || "Event not found");
        if (active) setData(result.data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Couldn’t load event details");
        }
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [eventId, error]);

  if (error) {
    return (
      <div role="alert" className="space-y-3 px-4 py-16 text-center text-sm">
        <p>{error}</p>
        <button className="cursor-pointer font-medium text-indigo-700 hover:underline" onClick={() => setError("")}>
          Try again
        </button>
      </div>
    );
  }

  if (!data) {
    return <p role="status" className="py-16 text-center text-zinc-500">Loading event details…</p>;
  }

  const { event, bookedBy } = data;
  const date = new Date(event.date);

  return (
    <>
      <section className="border-b border-zinc-200 px-4 py-6 wrap-anywhere sm:px-6 sm:py-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{event.title}</h1>
        <div className="mt-4 space-y-2 text-sm font-medium text-zinc-700">
          <time dateTime={date.toISOString()} className="flex items-start gap-2">
            <TbCalendarEvent aria-hidden size={18} className="shrink-0 text-indigo-600" />
            {dateLabel.format(date)}
          </time>
          <p className="flex items-start gap-2">
            <TbMapPin aria-hidden size={18} className="shrink-0 text-indigo-600" />
            {event.location}
          </p>
        </div>
        <p className="mt-4 text-sm leading-6 whitespace-pre-line text-zinc-600">
          {event.description}
        </p>
      </section>
      <Attendees users={bookedBy} />
    </>
  );
}

export default function EventDetails() {
  const { eventId } = useParams();

  return (
    <div className="mx-auto min-h-dvh max-w-2xl border-zinc-200 bg-white text-zinc-900 sm:border-x">
      <nav className="flex items-center justify-between border-b border-zinc-200 px-4 py-4 sm:px-6">
        <Link to="/admin/dashboard" className="flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:underline">
          <TbArrowLeft aria-hidden size={18} /> Manage events
        </Link>
        <span className="rounded-sm border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Admin
        </span>
      </nav>
      <main>
        {eventId && <EventContent key={eventId} eventId={eventId} />}
      </main>
    </div>
  );
}
