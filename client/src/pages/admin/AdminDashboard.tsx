import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  TbMovieOff,
  TbTrash,
  TbCalendar,
  TbLogout2,
  TbMovie,
  TbLocation,
} from "react-icons/tb";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useNavigate } from "react-router-dom";
import type { Event } from "../../types/event";
import { eventApi } from "../../api/event.api";
import { Textarea } from "../../components/ui/Textarea";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [event, setEvent] = useState<
    Omit<Event, "_id" | "createdAt" | "updatedAt">
  >({
    title: "",
    description: "",
    location: "",
    date: new Date(),
  });

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
    }).format(new Date(date));

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const res = await eventApi.events();

      if (!res.data) {
        throw new Error(res.message || "Failed to fetch Events");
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

  const deleteEvent = async (id: string) => {
    try {
      setShowDeleteModal(false);
      const res = await eventApi.delete(id);
      if (res.success) {
        toast.success("Event deleted successfully");
        fetchEvents();
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    setTimeout(() => {
      navigate("/login");
    }, 500);
  };

  const createEvent = async () => {
    try {
      setCreating(true);
      const res = await eventApi.create(event);
      if (!res.data) {
        throw new Error(res.message || "Failed to create event");
      }
      toast.success("Event created successfully");
      fetchEvents();
      setCreateModal(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setCreating(false);
      setCreateModal(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEvents();
  }, []);

  return (
    <div className="w-full h-full min-h-screen bg-surface-muted/10">
      <div className="max-w-2xl mx-auto border-r border-l border-surface-muted min-h-screen bg-white">
        {/* Header */}
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted flex items-center gap-4 justify-start sticky top-0 bg-white z-10">
          <div className="flex items-center justify-center md:w-14 w-10 aspect-square rounded-full bg-primary mb-2 text-white text-2xl ">
            <TbMovie />
          </div>
          <div>
            <h1 className="md:text-3xl text-xl font-bold">Ticket Bookings</h1>
            <p className="text-foreground-muted md:text-base text-xs">
              Create, manage and track your events
            </p>
          </div>
        </div>
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted flex items-center justify-between gap-3">
          <div className="text-foreground-muted text-sm">Events</div>
          <Button
            variant="secondary"
            onClick={() => setLogoutModalOpen(true)}
            className="flex items-center gap-2"
          >
            <TbLogout2 size={18} />
            Logout
          </Button>
        </div>
        {/* Create New Event */}
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted bg-surface-muted/20">
          <div className="flex md:flex-row flex-col w-full gap-3 items-center justify-between">
            <Button
              onClick={() => {
                setCreateModal(true);
              }}
              className="shrink-0 md:w-auto w-full"
            >
              New Event
            </Button>
          </div>
        </div>
        {/* Events List */}
        <div className="  bg-white min-h-80">
          {loading ? (
            <div className="border-b border-surface-muted flex flex-col gap-3 h-80 items-center justify-center py-4 px-4 md:px-6 ">
              <div className="animate-spin rounded-full h-8 w-8 border-b  border-primary" />
              <p className="text-foreground-muted text-sm">Loading ...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="border-b border-surface-muted flex flex-col gap-3 h-80 items-center justify-center px-4 md:px-6 py-4">
              <div className="flex items-center justify-center md:w-14 w-10 aspect-square rounded-full bg-surface-muted mb-2 text-foreground text-2xl">
                <TbMovieOff />
              </div>
              <p className="text-foreground-muted text-sm">
                No Events found. Create one above.
              </p>
            </div>
          ) : (
            <div>
              {events.map((event) => (
                <div
                  key={event._id}
                  className=" border-b border-surface-muted bg-surface px-6 py-3 "
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-semibold text-foreground"
                      title={event.title}
                    >
                      {event.title}
                    </p>
                    <span className="text-xs text-foreground-muted my-3 block">
                      {event.description}
                    </span>

                    <div className=" flex items-center justify-between gap-3 text-xs text-foreground-muted">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <TbCalendar size={14} />
                          <span>{formatDate(event.date.toString())}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <TbLocation size={14} />
                          <span>{event.location}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="secondary"
                          onClick={() => {
                            navigate(`/admin/event/${event._id}`);
                          }}
                        >
                          Details
                        </Button>
                        <button
                          onClick={() => {
                            setSelectedEvent(event);
                            setShowDeleteModal(true);
                          }}
                          className="rounded-xl p-2 text-foreground-muted transition hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                          title="Delete"
                        >
                          <TbTrash size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Create Event Modal */}
        <Modal
          isOpen={createModal}
          onClose={() => {
            if (!loading) {
              setCreateModal(false);
            }
          }}
          size="md"
          title="Create Event"
        >
          <div className="space-y-5">
            <form className="space-y-4">
              <Input
                label="Event Name"
                type="text"
                placeholder="Event Name"
                required={true}
                onChange={(e) => {
                  setEvent({
                    ...event,
                    title: e.target.value,
                  });
                }}
              />
              <Textarea
                label="Event Description"
                placeholder="Event Description"
                required={true}
                onChange={(e) => {
                  setEvent({
                    ...event,
                    description: e.target.value,
                  });
                }}
              />
              <Input
                label="Event Location"
                type="text"
                placeholder="Event Location"
                required={true}
                onChange={(e) => {
                  setEvent({
                    ...event,
                    location: e.target.value,
                  });
                }}
              />
              <Input
                label="Event Date"
                type="date"
                placeholder="Event Date"
                required={true}
                onChange={(e) => {
                  setEvent({
                    ...event,
                    date: new Date(e.target.value),
                  });
                }}
              />
            </form>
            {/* Footer */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={loading}
              >
                Cancel
              </Button>

              <Button
                onClick={() => {
                  createEvent();
                }}
                disabled={creating}
              >
                {creating ? "Creating..." : "Create Event"}
              </Button>
            </div>
          </div>
        </Modal>
        {/* Delete Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            if (!loading) {
              setShowDeleteModal(false);
            }
          }}
          size="md"
          title="Delete Event"
        >
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="md:w-11 w-8 aspect-square md:text-xl text-sm rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <TbTrash className="text-red-600" />
              </div>

              <div>
                <h3 className="font-semibold md:text-base text-sm text-foreground">
                  Are you sure you want to delete this Event?
                </h3>

                <p className="md:text-sm text-xs text-foreground-muted mt-1">
                  This action cannot be undone. Your event will be permanently
                  removed.
                </p>
              </div>
            </div>

            <div className="bg-surface-muted/10 border border-surface-muted rounded-lg p-3">
              <p className="font-medium md:text-sm text-xs">
                {selectedEvent?.title || "_"}
              </p>

              <p className="md:text-sm text-xs text-foreground-muted mt-1 line-clamp-2">
                {selectedEvent?.description}
              </p>
            </div>
            {/* Footer */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={loading}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                onClick={() => {
                  deleteEvent(selectedEvent?._id || "");
                  setShowDeleteModal(false);
                }}
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete Event"}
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

export default AdminDashboard;
