import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

export default function Forbidden() {
  const { isAdmin } = useAuth();
  return (
    <div className="py-20 text-center">
      <p className="text-7xl font-extrabold text-brand-500">403</p>
      <h1 className="mt-4 text-2xl font-bold">Access denied</h1>
      <p className="mt-2 text-muted">Your account does not have permission to open this page.</p>
      <div className="mt-8 flex justify-center">
        <Button as={Link} to={isAdmin ? "/admin" : "/dashboard"}>Back to dashboard</Button>
      </div>
    </div>
  );
}
