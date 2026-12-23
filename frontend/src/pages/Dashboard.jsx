import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, BarChart3, LayoutDashboard, Search, Wallet } from "lucide-react";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Card from "../components/ui/Card";
import Select from "../components/ui/Select";
import DonutChart from "../components/charts/DonutChart";
import CategoryLegend from "../components/charts/CategoryLegend";
import CategoryIcon from "../components/expenses/CategoryIcon";
import { useAuth } from "../hooks/useAuth";
import { useCategories } from "../hooks/useCategories";
import { getExpenses } from "../api/expense";
import { getBudgets } from "../api/budget";
import savingsGoalsImg from "../assets/images/savings-goals.jpg";
import guidesHeroImg from "../assets/images/guides-hero.jpg";
import {
  currentMonth,
  formatDate,
  formatLongDate,
  formatMoney,
  formatMonth,
  formatTime,
  recentMonths,
} from "../utils/format";

function Stat({ tone, icon: Icon, label, value }) {
  const tones = {
    green: "bg-[#ddf4e4] text-[#17874a]",
    blue: "bg-[#e3eefb] text-[#2d5fbf]",
    orange: "bg-[#fdebd3] text-[#e07b1f]",
  };
  return (
    <div className={`rounded-[18px] px-6 py-5 ${tones[tone]}`}>
      <div className="flex items-center gap-2 text-sm font-medium">
        <Icon size={18} aria-hidden="true" />
        {label}
      </div>
      <p className="mt-3 text-[30px] leading-none font-bold">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { colorOf } = useCategories();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [month, setMonth] = useState(currentMonth());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getExpenses()
      .then(setExpenses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    getBudgets({ month })
      .then(setBudgets)
      .catch((err) => setError(err.message));
  }, [month]);

  if (isAdmin) return <Navigate to="/admin" replace />;

  const inMonth = expenses.filter((expense) => expense.expense_date.startsWith(month));
  const spent = inMonth.reduce((sum, expense) => sum + expense.amount, 0);
  const budget = budgets.reduce((sum, item) => sum + item.amount, 0);
  const remaining = budget - spent;

  const byCategory = {};
  inMonth.forEach((expense) => {
    byCategory[expense.category] = (byCategory[expense.category] || 0) + expense.amount;
  });
  const slices = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value, color: colorOf(name) }));

  return (
    <>
      {/* top bar of the design: search, then the signed-in user */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            navigate(`/expenses?search=${encodeURIComponent(search)}`);
          }}
          className="relative w-full max-w-sm"
          role="search"
        >
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Search expenses"
            placeholder="Search expenses..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-h-11 w-full rounded-lg border border-line bg-white pr-4 pl-11 text-[15px] outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          />
        </form>
        <Link to="/profile" className="flex shrink-0 items-center gap-3">
          <Avatar user={user} size="lg" />
          <span className="hidden font-semibold sm:inline">Hey, {user.name.split(" ")[0]}!</span>
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight">Welcome back, {user.name.split(" ")[0]}! 👋</h1>
          <p className="mt-1 text-[15px] text-muted">Here&apos;s a quick summary of your spending.</p>
          <p className="mt-2 text-sm text-muted">
            <span className="font-semibold capitalize text-ink">{user.name}</span> · Role:{" "}
            <span className="font-semibold capitalize text-ink">{user.role}</span> · Account created{" "}
            {formatLongDate(user.created_at)} at {formatTime(user.created_at)}
          </p>
        </div>
        <div className="sm:w-48">
          <Select aria-label="Month" value={month} onChange={(event) => setMonth(event.target.value)}>
            {recentMonths().map((value) => (
              <option key={value} value={value}>{formatMonth(value)}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mb-6"><Alert>{error}</Alert></div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Stat tone="green" icon={Wallet} label="Total Spent" value={formatMoney(spent)} />
        <Stat tone="blue" icon={BarChart3} label="Monthly Budget" value={budget ? formatMoney(budget) : "Not set"} />
        <Stat tone="orange" icon={LayoutDashboard} label="Remaining" value={budget ? formatMoney(remaining) : "-"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <h2 className="text-lg font-bold">Spending Overview</h2>
          {loading ? (
            <p className="mt-6 text-muted">Loading...</p>
          ) : slices.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-muted">No expenses in {formatMonth(month)} yet.</p>
              <Link to="/expenses/new" className="mt-3 inline-block font-semibold text-brand-600 hover:underline">
                Add your first expense
              </Link>
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row sm:px-2">
              <DonutChart slices={slices} />
              <CategoryLegend slices={slices} />
            </div>
          )}
        </Card>

        <Card className="flex flex-col">
          <h2 className="text-lg font-bold">Recent Expenses</h2>
          {expenses.length === 0 && !loading ? (
            <p className="mt-6 text-muted">You have not added any expense yet.</p>
          ) : (
            <ul className="mt-5 flex flex-col gap-4">
              {expenses.slice(0, 5).map((expense) => (
                <li key={expense.id}>
                  <Link to={`/expenses/${expense.id}`} className="flex items-center gap-3 rounded-lg hover:bg-page">
                    <CategoryIcon name={expense.category} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{expense.title}</p>
                      <p className="truncate text-xs text-muted">{expense.category} • {formatDate(expense.expense_date)}</p>
                    </div>
                    <b className="text-sm whitespace-nowrap">{formatMoney(expense.amount)}</b>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link to="/expenses" className="mt-auto flex items-center justify-center gap-1.5 pt-6 text-sm font-semibold text-brand-600 hover:underline">
            View All <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </Card>
      </div>

      {/* visual quick links using brand photography */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Link
          to="/goals"
          className="group grid overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_2px_10px_rgba(22,37,29,0.05)] transition-colors hover:border-brand-200 sm:grid-cols-[1.2fr_1fr]"
        >
          <div className="flex flex-col justify-center p-6">
            <span className="text-xs font-semibold tracking-wide text-brand-700 uppercase">Savings Goals</span>
            <h3 className="mt-1.5 text-lg font-bold">Track your next target</h3>
            <p className="mt-1 text-sm text-muted">Add deposits and watch your progress bar fill up.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 group-hover:underline">
              Open Goals <ArrowRight size={15} aria-hidden="true" />
            </span>
          </div>
          <div className="h-36 overflow-hidden sm:h-full">
            <img
              src={savingsGoalsImg}
              alt="Savings jar with coins and a green plant"
              className="h-full w-full object-cover object-right transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </Link>

        <Link
          to="/guides"
          className="group grid overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_2px_10px_rgba(22,37,29,0.05)] transition-colors hover:border-brand-200 sm:grid-cols-[1.2fr_1fr]"
        >
          <div className="flex flex-col justify-center p-6">
            <span className="text-xs font-semibold tracking-wide text-brand-700 uppercase">Financial Guides</span>
            <h3 className="mt-1.5 text-lg font-bold">Download PDF checklists</h3>
            <p className="mt-1 text-sm text-muted">Budget templates and tips prepared by the admin team.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 group-hover:underline">
              Browse Guides <ArrowRight size={15} aria-hidden="true" />
            </span>
          </div>
          <div className="h-36 overflow-hidden sm:h-full">
            <img
              src={guidesHeroImg}
              alt="Minimalist budgeting guidebooks on an oak desk"
              className="h-full w-full object-cover object-right transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </Link>
      </div>
    </>
  );
}
