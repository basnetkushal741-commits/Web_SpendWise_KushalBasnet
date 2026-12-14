import { Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Forbidden from "../pages/Forbidden";

// RBAC on the frontend: <RoleRoute roles={["admin"]} /> hides pages from other roles
export default function RoleRoute({ roles }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Forbidden />;
  }
  return <Outlet />;
}
