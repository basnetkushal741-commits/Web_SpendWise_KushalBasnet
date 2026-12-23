import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Check, Search } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Select from "../components/ui/Select";
import Pagination from "../components/ui/Pagination";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import ExpenseTable from "../components/expenses/ExpenseTable";
import { useAuth } from "../hooks/useAuth";
import { useDebounce } from "../hooks/useDebounce";
import { useCategories } from "../hooks/useCategories";
import { getExpenses, deleteExpense } from "../api/expense";
import { formatMonth, formatMoney, recentMonths } from "../utils/format";

const PAGE_SIZE = 8;

// scope="all" is the admin version: every user's expenses with an Owner column
export default function Expenses({ scope = "" }) {
  const { user } = useAuth();
  const { categories } = useCategories();
  const location = useLocation();
  const navigate = useNavigate();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState({ category: "", month: "" });
  const [applied, setApplied] = useState({ category: "", month: "" });
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounce(search);

  // clear the notice from history so it does not show again on refresh
  useEffect(() => {
    if (location.state?.notice) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  useEffect(() => {
    let ignore = false;
    getExpenses({ search: debouncedSearch, category: applied.category, scope })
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
  }, [debouncedSearch, applied.category, scope]);

  // the month filter runs in the browser, the dates are plain text
  const visible = applied.month
    ? expenses.filter((expense) => expense.expense_date.startsWith(applied.month))
    : expenses;
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const rows = visible.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const total = visible.reduce((sum, expense) => sum + expense.amount, 0);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteExpense(toDelete.id);
      setExpenses((current) => current.filter((expense) => expense.id !== toDelete.id));
      setNotice("Expense deleted");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <>
      <PageHeading
        title={scope === "all" ? "All Users' Expenses" : "All Expenses"}
        subtitle={scope === "all" ? "Every expense from every user." : "View and manage all your expenses."}
      >
        <div className="relative w-full sm:w-72">
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Search expenses"
            placeholder="Search..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="min-h-11 w-full rounded-lg border border-line bg-white pr-4 pl-11 text-[15px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          />
        </div>
      </PageHeading>

      <div className="mb-4 flex flex-col gap-3">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setApplied(draft);
          setPage(1);
        }}
        className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="sm:w-52">
          <Select aria-label="Category" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>{category.name}</option>
            ))}
          </Select>
        </div>
        <div className="sm:w-52">
          <Select aria-label="Time" value={draft.month} onChange={(event) => setDraft({ ...draft, month: event.target.value })}>
            <option value="">All Time</option>
            {recentMonths().map((month) => (
              <option key={month} value={month}>{formatMonth(month)}</option>
            ))}
          </Select>
        </div>
        <Button type="submit">
          <Check size={18} aria-hidden="true" />
          Apply
        </Button>
      </form>

      <div className="overflow-hidden rounded-[18px] bg-white shadow-[0_2px_10px_rgba(22,37,29,0.06)]">
        {loading ? (
          <p className="p-8 text-muted">Loading expenses...</p>
        ) : visible.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-lg font-semibold">No expenses found</p>
            <p className="mt-1 text-muted">
              {search || applied.category || applied.month
                ? "Try a different search or filter."
                : "Add your first expense to get started."}
            </p>
            {scope !== "all" && (
              <div className="mt-6 flex justify-center">
                <Button as={Link} to="/expenses/new">Add Expense</Button>
              </div>
            )}
          </div>
        ) : (
          <>
            <ExpenseTable
              expenses={rows}
              startNumber={(safePage - 1) * PAGE_SIZE + 1}
              currentUser={user}
              showOwner={scope === "all"}
              onDelete={setToDelete}
            />
            <div className="border-t border-line">
              <Pagination page={safePage} pageSize={PAGE_SIZE} total={visible.length} onChange={setPage} />
            </div>
          </>
        )}
      </div>
      {!loading && visible.length > 0 && (
        <p className="mt-4 text-right text-sm text-muted">
          Total of these expenses: <b className="text-ink">{formatMoney(total)}</b>
        </p>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete expense?"
          message={`"${toDelete.title}" (${formatMoney(toDelete.amount)}) will be removed for good.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}
