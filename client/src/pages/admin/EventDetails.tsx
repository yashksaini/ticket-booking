import { EventTicket } from "../../components/EventTicket";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { TbArrowLeft, TbMail, TbSearch, TbUsers } from "react-icons/tb";
import { bookingApi } from "../../api/booking.api";
import type { BookedByResponse } from "../../types/booking";

function Attendees({ users }: { users: BookedByResponse["bookedBy"] }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const results = users.filter(({ name, email }) =>
    [name, email].some((value) => value.toLowerCase().includes(search)),
  );

  return (
    <section
      aria-labelledby="attendees"
      className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white"
    >
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <h2
          id="attendees"
          className="flex items-center gap-2 text-lg font-semibold"
        >
          <TbUsers aria-hidden size={20} className="text-indigo-600" />
          Attendees
          <span
            aria-live="polite"
            className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-semibold text-indigo-700 tabular-nums"
          >
            {search && `${results.length} of `}
            {users.length}
          </span>
        </h2>
        {users.length > 0 && (
          <label className="relative flex items-center">
            <TbSearch
              aria-hidden
              size={17}
              className="absolute left-3 text-zinc-500"
            />
            <input
              type="search"
              aria-label="Search attendees by name or email"
              placeholder="Search by name or email"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full sm:w-64"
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
            <li
              key={id}
              className="flex items-center gap-3 border-b border-zinc-200 px-4 py-4 sm:px-6"
            >
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700"
              >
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
          setError(
            err instanceof Error ? err.message : "Couldn’t load event details",
          );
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
        <button
          className="cursor-pointer font-medium text-indigo-700 hover:underline"
          onClick={() => setError("")}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <p role="status" className="py-16 text-center text-zinc-500">
        Loading event details…
      </p>
    );
  }

  const { event, bookedBy } = data;

  return (
    <>
      <EventTicket event={event} heading="h1" />
      <Attendees users={bookedBy} />
    </>
  );
}

export default function EventDetails() {
  const { eventId } = useParams();

  return (
    <div className="ticket-page">
      <nav>
        <Link
          to="/admin/dashboard"
          className="flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:underline"
        >
          <TbArrowLeft aria-hidden size={18} /> Manage events
        </Link>
        <span className="rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-700">
          Admin
        </span>
      </nav>
      <main>{eventId && <EventContent key={eventId} eventId={eventId} />}</main>
    </div>
  );
}
