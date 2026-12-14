import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Select from "../components/ui/Select";
import Input from "../components/ui/Input";
import ExpenseTable from "../components/expenses/ExpenseTable";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import { getExpenses, deleteExpense } from "../api/expense";
import { CATEGORY_NAMES } from "../constants/categories";
import { formatMoney } from "../utils/format";

export default function Expenses() {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [showAll, setShowAll] = useState(false);
  const debouncedSearch = useDebounce(search);

  // clear the notice from history so it does not show again on refresh
  useEffect(() => {
    if (location.state?.notice) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  useEffect(() => {
    let ignore = false;
    getExpenses({
      search: debouncedSearch,
      category,
      scope: showAll ? "all" : "",
    })
      .then((data) => {
        if (ignore) return;
        setExpenses(data);
        setError("");
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [debouncedSearch, category, showAll]);

  async function handleDelete(id) {
    setError("");
    try {
      await deleteExpense(id);
      setExpenses((current) => current.filter((expense) => expense.id !== id));
      setNotice("Expense deleted");
    } catch (err) {
      setError(err.message);
    }
  }

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <>
      <PageHeader
        badge="Expenses"
        title={showAll ? "All expenses" : "My expenses"}
        subtitle="Search, filter, edit and delete your expenses."
        actions={
          <Button as={Link} to="/expenses/new">
            Add expense
          </Button>
        }
      />
      <Container className="py-10">
        <div className="mb-4 flex flex-col gap-3">
          <Alert type="success">{notice}</Alert>
          <Alert>{error}</Alert>
        </div>

        <div
          className={`mb-6 grid gap-4 sm:grid-cols-2 lg:items-end ${
            isAdmin ? "lg:grid-cols-[1fr_220px_auto]" : "lg:grid-cols-[1fr_220px]"
          }`}
        >
          <Input
            label="Search"
            id="search"
            type="search"
            placeholder="Search by title"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            label="Category"
            id="filter-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORY_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
          {isAdmin && (
            <label className="flex min-h-12 items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 accent-emerald-500"
                checked={showAll}
                onChange={(event) => {
                  setLoading(true);
                  setShowAll(event.target.checked);
                }}
              />
              Show all users
            </label>
          )}
        </div>

        {loading ? (
          <p className="text-slate-500">Loading expenses...</p>
        ) : expenses.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 px-6 py-14 text-center">
            <p className="text-lg font-semibold">No expenses found</p>
            <p className="mt-1 text-slate-500">
              {search || category
                ? "Try a different search or category."
                : "Add your first expense to get started."}
            </p>
            <div className="mt-6 flex justify-center">
              <Button as={Link} to="/expenses/new">
                Add expense
              </Button>
            </div>
          </div>
        ) : (
          <>
            <ExpenseTable
              expenses={expenses}
              currentUser={user}
              showOwner={showAll}
              onDelete={handleDelete}
            />
            <p className="mt-4 text-right text-sm text-slate-500">
              {expenses.length} expense{expenses.length === 1 ? "" : "s"} · Total{" "}
              <b className="text-slate-900">{formatMoney(total)}</b>
            </p>
          </>
        )}
      </Container>
    </>
  );
}
