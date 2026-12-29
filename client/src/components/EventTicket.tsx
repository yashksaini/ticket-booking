import type { ReactNode } from "react";
import { TbCalendarEvent, TbMapPin, TbTicket } from "react-icons/tb";
import type { Event } from "../types/event";

const dateLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });
const month = new Intl.DateTimeFormat("en-US", { month: "short" });
const palettes = ["violet", "ocean", "berry", "amber"];

interface EventTicketProps {
  event?: Event;
  children?: ReactNode;
  heading?: "h1" | "h2" | "h3";
  compact?: boolean;
}

export function EventTicket({
  event,
  children,
  heading: Heading = "h2",
  compact = false,
}: EventTicketProps) {
  const date = event && new Date(event.date);
  // Keep each event's color consistent across searches and pages.
  const key = Array.from(event?._id ?? "").reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );
  const palette = palettes[key % palettes.length];

  return (
    <article className="ticket" data-color={palette}>
      <div className="ticket-stub" aria-hidden>
        {date ? (
          <div className="text-center">
            <div className="text-xs font-bold tracking-widest uppercase">
              {month.format(date)}
            </div>
            <div className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {String(date.getDate()).padStart(2, "0")}
            </div>
          </div>
        ) : (
          <TbTicket size={30} />
        )}
        <div className="ticket-bars" />
      </div>
      <div className="flex min-w-0 flex-col px-4 py-4 wrap-anywhere sm:px-6 sm:py-5">
        <Heading
          className={
            Heading === "h1"
              ? "text-2xl font-bold tracking-tight sm:text-3xl"
              : "text-lg leading-snug font-bold tracking-tight sm:text-xl"
          }
        >
          {event?.title || "Event details unavailable"}
        </Heading>
        {event && date && (
          <>
            <div className="mt-3 space-y-2 text-sm font-medium text-slate-700">
              <time
                dateTime={date.toISOString()}
                className="flex items-start gap-2"
              >
                <TbCalendarEvent
                  aria-hidden
                  size={18}
                  className="ticket-icon"
                />
                {dateLabel.format(date)}
              </time>
              <p className="flex items-start gap-2">
                <TbMapPin aria-hidden size={18} className="ticket-icon" />
                {event.location}
              </p>
            </div>
            {!compact && (
              <p className="mt-3 text-sm leading-6 whitespace-pre-line text-slate-600">
                {event.description}
              </p>
            )}
          </>
        )}
        {children && (
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-dashed border-slate-200 pt-3">
            {children}
          </div>
        )}
      </div>
    </article>
  );
}
