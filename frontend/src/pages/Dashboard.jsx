import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api/client";

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function Detail({ label, children }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-200 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="font-semibold text-slate-900">{children}</dd>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // this route is protected, so it only works for a logged-in user
  useEffect(() => {
    api("/expenses")
      .then((data) => setExpenses(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-brand-50">
      <Container className="py-10 sm:py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-3 inline-block rounded-full bg-brand-100 px-4 py-2 text-[13px] font-semibold text-brand-700">
              Dashboard
            </span>
            <h1 className="text-3xl leading-[normal] font-extrabold tracking-tight sm:text-4xl">
              Welcome back, {user.name}
            </h1>
            <p className="mt-2 text-slate-500">
              Here are your account details.
            </p>
          </div>
          <Button variant="outline" onClick={logout} className="md:hidden">
            Log out
          </Button>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card className="bg-white">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-2xl font-bold text-white"
              >
                {user.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xl font-bold">{user.name}</p>
                <p className="truncate text-slate-500">{user.email}</p>
              </div>
            </div>
            <dl className="mt-6">
              <Detail label="Name">{user.name}</Detail>
              <Detail label="Role">
                <span className="rounded-full bg-brand-100 px-3 py-1 text-sm text-brand-700 capitalize">
                  {user.role}
                </span>
              </Detail>
              <Detail label="Account created on">
                {formatDate(user.created_at)}
              </Detail>
              <Detail label="Account created at">
                {formatTime(user.created_at)}
              </Detail>
            </dl>
          </Card>

          <Card className="bg-white">
            <h2 className="text-xl font-bold">Recent expenses</h2>
            <p className="mt-1 text-sm text-slate-500">
              This list comes from a protected API route.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              {loading && <p className="text-slate-500">Loading expenses...</p>}
              <Alert>{error}</Alert>
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between rounded-[14px] bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">{expense.title}</p>
                    <p className="text-sm text-slate-500">{expense.category}</p>
                  </div>
                  <b>Rs. {expense.amount.toLocaleString("en-IN")}</b>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Container>
    </div>
  );
}
