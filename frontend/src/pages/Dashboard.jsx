import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import SummaryCard from "../components/dashboard/SummaryCard";
import CategoryBreakdown from "../components/dashboard/CategoryBreakdown";
import RecentExpenses from "../components/dashboard/RecentExpenses";
import ProfileCard from "../components/dashboard/ProfileCard";
import { useAuth } from "../hooks/useAuth";
import { getExpenses } from "../api/expense";
import { formatMoney, todayString } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getExpenses()
      .then(setExpenses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const thisMonth = todayString().slice(0, 7);
  const monthTotal = expenses
    .filter((expense) => expense.expense_date.startsWith(thisMonth))
    .reduce((sum, expense) => sum + expense.amount, 0);

  const byCategory = {};
  expenses.forEach((expense) => {
    byCategory[expense.category] =
      (byCategory[expense.category] || 0) + expense.amount;
  });
  const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];

  return (
    <>
      <PageHeader
        badge="Dashboard"
        title={`Welcome back, ${user.name}`}
        subtitle="Here is a quick look at your spending."
        actions={
          <>
            <Button as={Link} to="/expenses" variant="outline">
              View expenses
            </Button>
            <Button as={Link} to="/expenses/new">
              Add expense
            </Button>
          </>
        }
      />
      <Container className="py-10">
        <Alert>{error}</Alert>
        {loading ? (
          <p className="text-slate-500">Loading your dashboard...</p>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryCard label="Total spent" value={formatMoney(total)} />
              <SummaryCard label="This month" value={formatMoney(monthTotal)} />
              <SummaryCard label="Expenses" value={expenses.length} />
              <SummaryCard
                label="Top category"
                value={top ? top[0] : "-"}
                hint={top ? formatMoney(top[1]) : "No expenses yet"}
              />
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <RecentExpenses expenses={expenses} />
              <CategoryBreakdown expenses={expenses} />
            </div>
            <div className="mt-6">
              <ProfileCard user={user} />
            </div>
          </>
        )}
      </Container>
    </>
  );
}
