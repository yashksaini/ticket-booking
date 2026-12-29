import { EventList } from "../../components/EventList";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TbArrowUpRight,
  TbLogout2,
  TbPlus,
  TbTrash,
} from "react-icons/tb";
import { toast } from "sonner";
import { Input } from "../../components/ui/Input";
import { Textarea } from "../../components/ui/Textarea";
import { eventApi } from "../../api/event.api";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import { logout } from "../../store/slices/authSlice";
import type { Event } from "../../types/event";

const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });

const AdminDashboard = () => {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const [events, setEvents] = useState<Event[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [query, setQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [saving, setSaving] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    if (status !== "loading") return;
    let active = true;
    const load = async () => {
      try {
        const result = await eventApi.events();
        if (!active) return;
        setEvents(result.data.events);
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

  const createEvent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving) return;
    const fields = new FormData(e.currentTarget);
    const title = String(fields.get("title")).trim();
    const description = String(fields.get("description")).trim();
    const location = String(fields.get("location")).trim();
    if (title.length < 3 || location.length < 3 || description.length < 10) {
      toast.error("Use at least 3 characters for the name and location, and 10 for the description.");
      return;
    }
    setSaving(true);
    try {
      const result = await eventApi.create({
        title, description, location, date: new Date(String(fields.get("date"))),
      });
      if (!result.success) throw new Error(result.message || "Could not create event");
      setCreateOpen(false);
      setQuery("");
      setStatus("loading");
      toast.success("Event created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create event");
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async () => {
    if (!selectedEvent || saving) return;
    setSaving(true);
    try {
      const result = await eventApi.delete(selectedEvent._id);
      if (!result.success) throw new Error(result.message || "Could not delete event");
      setEvents((items) => items.filter((item) => item._id !== selectedEvent._id));
      setSelectedEvent(null);
      toast.success("Event deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete event");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto min-h-dvh max-w-2xl border-zinc-200 bg-white text-zinc-900 sm:border-x [&_button]:rounded-sm [&_button]:shadow-none">
      <header className="border-b border-zinc-200 bg-white">
        <nav className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <div className="mr-auto flex items-center gap-2 font-semibold tracking-tight">
            <img src="/ticket.svg" alt="" width="30" height="30" />
            <span className="max-sm:sr-only">Ticket Booking</span>
          </div>
          <span className="rounded-sm border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            Admin
          </span>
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
            Manage events
          </h1>
          <Button
            className="flex items-center gap-2"
            onClick={() => setCreateOpen(true)}
            disabled={status === "loading"}
          >
            <TbPlus size={18} /> New event
          </Button>
        </div>
        <EventList
          events={events}
          status={status}
          query={query}
          onSearch={setQuery}
          onRetry={() => setStatus("loading")}
          renderActions={(event) => (
            <>
              <Link
                to={`/admin/event/${event._id}`}
                className="flex min-h-9 items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-zinc-300 bg-white px-3 text-sm font-medium hover:border-indigo-600 hover:text-indigo-700 max-sm:flex-1"
              >
                Details <TbArrowUpRight size={16} />
              </Link>
              <button
                aria-label={`Delete ${event.title}`}
                title="Delete event"
                onClick={() => setSelectedEvent(event)}
                className="grid size-9 cursor-pointer place-items-center border border-zinc-300 bg-white text-zinc-600 hover:border-rose-500 hover:text-rose-600"
              >
                <TbTrash size={17} />
              </button>
            </>
          )}
        />
      </main>

      <Modal
        isOpen={createOpen}
        onClose={() => { if (!saving) setCreateOpen(false); }}
        size="sm"
        title="New event"
      >
        <form onSubmit={createEvent}>
          <fieldset disabled={saving} className="min-w-0 space-y-4">
            <Input label="Event name" name="title" placeholder="Sunset Sessions" required minLength={3} />
            <Input label="Location" name="location" placeholder="Venue and city" required minLength={3} />
            <Input label="Event date" name="date" type="date" required />
            <Textarea
              label="Description"
              id="event-description"
              name="description"
              placeholder="What can attendees expect?"
              required
              minLength={10}
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{saving ? "Creating…" : "Create event"}</Button>
            </div>
          </fieldset>
        </form>
      </Modal>
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => { if (!saving) setSelectedEvent(null); }}
        size="sm"
        title="Delete event?"
      >
        {selectedEvent && (
          <div className="space-y-5">
            <div className="space-y-1 border border-zinc-200 bg-slate-50 p-4 text-sm wrap-anywhere">
              <h3 className="text-lg font-semibold">{selectedEvent.title}</h3>
              <p>{fullDate.format(new Date(selectedEvent.date))}</p>
              <p>{selectedEvent.location}</p>
            </div>
            <p className="text-sm text-slate-600">This permanently deletes the event. You can’t undo this action.</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSelectedEvent(null)} disabled={saving}>
                Cancel
              </Button>
              <Button variant="danger" onClick={deleteEvent} disabled={saving}>
                {saving ? "Deleting…" : "Delete event"}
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

export default AdminDashboard;
