import { EventTicket } from "./EventTicket";
import type { ReactNode } from "react";
import { TbCalendarOff, TbSearch } from "react-icons/tb";
import type { Event } from "../types/event";
import { Button } from "./ui/Button";

interface EventListProps {
  events: Event[];
  status: "loading" | "ready" | "error";
  query: string;
  onSearch: (value: string) => void;
  onRetry: () => void;
  renderActions: (event: Event) => ReactNode;
}

export function EventList({
  events,
  status,
  query,
  onSearch,
  onRetry,
  renderActions,
}: EventListProps) {
  const search = query.trim().toLowerCase();
  const results = events.filter(({ title, location }) =>
    [title, location].some((value) => value.toLowerCase().includes(search)),
  );

  return (
    <section aria-label="Events" className="pb-6">
      <div className="flex items-center justify-between gap-3 py-5">
        <label className="relative flex min-w-0 flex-1 items-center">
          <TbSearch className="absolute left-3 text-zinc-500" size={18} />
          <input
            type="search"
            aria-label="Search events or locations"
            placeholder="Search events or locations"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            className="w-full"
          />
        </label>
        <span
          aria-live="polite"
          className="empty:hidden rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-semibold text-indigo-800 tabular-nums"
        >
          {status === "ready" && (
            <>
              {search && `${results.length} of `}
              {events.length} {events.length === 1 ? "event" : "events"}
            </>
          )}
        </span>
      </div>
      {status === "loading" ? (
        <p role="status" className="py-24 text-center text-zinc-500">
          Loading events…
        </p>
      ) : status === "error" ? (
        <div role="alert" className="space-y-4 py-24 text-center">
          <p>Couldn’t load events.</p>
          <Button onClick={onRetry}>Try again</Button>
        </div>
      ) : !results.length ? (
        <div
          role="status"
          className="flex flex-col items-center gap-3 py-24 text-zinc-600"
        >
          <TbCalendarOff size={32} />
          <p>{search ? "No matching events" : "No events available"}</p>
          {search && (
            <Button variant="secondary" onClick={() => onSearch("")}>
              Clear search
            </Button>
          )}
        </div>
      ) : (
        <ul className="ticket-list">
          {results.map((event) => (
            <li key={event._id}>
              <EventTicket event={event}>{renderActions(event)}</EventTicket>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
