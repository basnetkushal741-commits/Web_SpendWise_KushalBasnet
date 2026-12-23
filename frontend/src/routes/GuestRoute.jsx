import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// login and register are only for users who are not logged in
export default function GuestRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="p-10 text-center text-slate-600">Loading...</p>;
  }
  if (user) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}