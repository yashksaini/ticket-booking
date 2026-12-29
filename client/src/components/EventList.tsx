import type { ReactNode } from "react";
import { TbCalendarEvent, TbCalendarOff, TbMapPin, TbSearch } from "react-icons/tb";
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

const dateLabel = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

export function EventList({
  events, status, query, onSearch, onRetry, renderActions,
}: EventListProps) {
  const search = query.trim().toLowerCase();
  const results = events.filter(({ title, location }) =>
    [title, location].some((value) => value.toLowerCase().includes(search)),
  );

  return (
    <section aria-label="Events" className="pb-6">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 pt-4 pb-5 sm:px-6">
        <label className="relative flex min-w-0 flex-1 items-center sm:max-w-md">
          <TbSearch className="absolute left-3 text-zinc-500" size={18} />
          <input
            type="search"
            aria-label="Search events or locations"
            placeholder="Search events or locations"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            className="w-full rounded-sm border border-zinc-300 py-2 pr-3 pl-10 text-sm focus:outline-indigo-600"
          />
        </label>
        <span aria-live="polite" className="text-xs text-zinc-600 tabular-nums sm:text-sm">
          {status === "ready" && (
            <>{search && `${results.length} of `}{events.length} {events.length === 1 ? "event" : "events"}</>
          )}
        </span>
      </div>
      {status === "loading" ? (
        <p role="status" className="py-24 text-center text-zinc-500">Loading events…</p>
      ) : status === "error" ? (
        <div role="alert" className="space-y-4 py-24 text-center">
          <p>Couldn’t load events.</p>
          <Button onClick={onRetry}>Try again</Button>
        </div>
      ) : !results.length ? (
        <div role="status" className="flex flex-col items-center gap-3 py-24 text-zinc-600">
          <TbCalendarOff size={32} />
          <p>{search ? "No matching events" : "No events available"}</p>
          {search && <Button variant="secondary" onClick={() => onSearch("")}>Clear search</Button>}
        </div>
      ) : (
        <ul>
          {results.map((event) => {
            const date = new Date(event.date);
            return (
              <li key={event._id} className="border-b border-zinc-200">
                <div className="px-4 pt-4 wrap-anywhere sm:px-6">
                  <h2 className="text-lg font-semibold leading-snug tracking-tight sm:text-xl">
                    {event.title}
                  </h2>
                  <div className="mt-3 space-y-1.5 text-sm font-medium text-zinc-700">
                    <time dateTime={date.toISOString()} className="flex items-start gap-2">
                      <TbCalendarEvent aria-hidden size={18} className="shrink-0 text-indigo-600" />
                      {dateLabel.format(date)}
                    </time>
                    <p className="flex items-start gap-2">
                      <TbMapPin aria-hidden size={18} className="shrink-0 text-indigo-600" />
                      {event.location}
                    </p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-zinc-600">
                    {event.description}
                  </p>
                </div>
                <div className="flex items-center justify-end gap-2 px-4 py-3 sm:px-6">
                  {renderActions(event)}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
