import { Navigate, Outlet } from "react-router-dom";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import { useAuth } from "../hooks/useAuth";
import { useAppSelector } from "../hooks/reduxHooks";

function SampleTicket() {
  return (
    <figure className="max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-indigo-100/50">
      <img src="/sunset.svg" alt="" className="w-full" />
      <figcaption className="flex">
        <div className="flex-1 p-5 lg:p-6">
          <p className="text-xs font-semibold tracking-widest text-indigo-600 uppercase">
            Sample ticket
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight lg:text-2xl">
            Sunset Sessions
          </h2>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <FiCalendar aria-hidden className="text-indigo-600" />
              24 May · 6:00 PM
            </p>
            <p className="flex items-center gap-2">
              <FiMapPin aria-hidden className="text-indigo-600" />
              Delhi
            </p>
          </div>
        </div>
        <div
          aria-hidden
          className="grid w-1/5 place-items-center border-l-2 border-dashed border-indigo-100 bg-indigo-50/40"
        >
          <div className="h-3/4 w-1/2 bg-[repeating-linear-gradient(0deg,#272455_0_2px,transparent_2px_5px,#272455_5px_6px,transparent_6px_8px,#272455_8px_12px,transparent_12px_14px)]" />
        </div>
      </figcaption>
    </figure>
  );
}

export const PublicLayout = () => {
  useAuth();
  const { user, loading } = useAppSelector((state) => state.auth);

  if (loading) {
    return (
      <div role="status" className="grid min-h-dvh place-items-center">
        Loading...
      </div>
    );
  }
  if (user?.role === "user") return <Navigate to="/app/dashboard" replace />;
  if (user?.role === "admin") return <Navigate to="/admin/dashboard" replace />;

  return (
    <main className="grid min-h-dvh bg-background text-slate-900 md:grid-cols-2">
      <aside className="hidden flex-col justify-between gap-10 bg-white p-8 md:flex lg:p-12 xl:p-16">
        <div className="flex items-center gap-3 text-sm font-bold tracking-wider text-indigo-700 uppercase">
          <img src="/ticket.svg" width="36" height="36" alt="" />
          Ticket Booking
        </div>
        <div>
          <p className="text-4xl leading-tight font-semibold tracking-tight lg:text-5xl">
            Your next event.
            <br />
            <span className="text-indigo-600">One ticket away.</span>
          </p>
          <p className="mt-5 max-w-md leading-7 text-slate-500">
            Discover events, book your spot, and keep track of your upcoming
            plans in one place.
          </p>
          <div className="mt-9">
            <SampleTicket />
          </div>
        </div>
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Ticket Booking
        </p>
      </aside>
      <section className="flex items-center justify-center px-6 py-12 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-indigo-700">
            <img src="/ticket.svg" width="28" height="28" alt="" />
            Ticket Booking
          </div>
          <Outlet />
        </div>
      </section>
    </main>
  );
};
