import { useSelector } from "react-redux";
import type { RootState } from "../store";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export const PublicLayout = () => {
  useAuth();
  const { user, loading } = useSelector((state: RootState) => state.auth);
  if (loading) return <div>Loading...</div>;
  if (user && user.role === "user") {
    return <Navigate to="/app/dashboard" replace />;
  } else if (user && user.role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return (
    <div className="flex w-full min-h-dvh bg-gray-100">
      <div className="flex-1 md:flex hidden bg-amber-50 justify-center items-center">
        Ticket Booking
      </div>
      <div className="w-1/2 bg-rose-50">
        <Outlet />
      </div>
    </div>
  );
};
