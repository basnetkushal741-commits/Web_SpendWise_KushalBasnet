import { useEffect, useState } from "react";
import { Calendar, ChevronDown, ChevronUp, Utensils } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Card from "../components/ui/Card";
import Select from "../components/ui/Select";
import Alert from "../components/ui/Alert";
import BarChart from "../components/charts/BarChart";
import DonutChart from "../components/charts/DonutChart";
import CategoryLegend from "../components/charts/CategoryLegend";
import { useCategories } from "../hooks/useCategories";
import { getExpenses } from "../api/expense";
import { currentMonth, formatMoney, formatMonth, recentMonths } from "../utils/format";

function previousMonth(month) {
  const [year, number] = month.split("-").map(Number);
  const date = new Date(year, number - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function StatCard({ tone, icon: Icon, label, children }) {
  const tones = { orange: "bg-[#fdebd3] text-[#e07b1f]", red: "bg-[#fde2e2] text-[#e5484d]" };
  return (
    <Card className="flex items-center gap-4 !p-5">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        {children}
      </div>
    </Card>
  );
}

export default function Analytics() {
  const { colorOf } = useCategories();
  const [expenses, setExpenses] = useState([]);
  const [month, setMonth] = useState(currentMonth());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getExpenses()
      .then(setExpenses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const inMonth = expenses.filter((expense) => expense.expense_date.startsWith(month));
  const total = inMonth.reduce((sum, expense) => sum + expense.amount, 0);

  // weeks of the month: days 1-7, 8-14, 15-21, 22 to the end
  const weeks = [0, 0, 0, 0];
  inMonth.forEach((expense) => {
    const day = Number(expense.expense_date.slice(8));
    weeks[Math.min(Math.floor((day - 1) / 7), 3)] += expense.amount;
  });

  const byCategory = {};
  inMonth.forEach((expense) => {
    byCategory[expense.category] = (byCategory[expense.category] || 0) + expense.amount;
  });
  const slices = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value, color: colorOf(name) }));
  const top = slices[0];

  // average per day: days passed so far in the current month, or the whole month
  const [year, number] = month.split("-").map(Number);
  const daysInMonth = new Date(year, number, 0).getDate();
  const days = month === currentMonth() ? new Date().getDate() : daysInMonth;
  const average = total / days;

  const last = expenses
    .filter((expense) => expense.expense_date.startsWith(previousMonth(month)))
    .reduce((sum, expense) => sum + expense.amount, 0);
  const change = last > 0 ? ((total - last) / last) * 100 : null;
  const up = change !== null && change > 0;

  return (
    <>
      <PageHeading title="Spending Analytics" subtitle="Get insights about your spending habits.">
        <div className="w-full sm:w-52">
          <Select aria-label="Month" value={month} onChange={(event) => setMonth(event.target.value)}>
            {recentMonths().map((value) => (
              <option key={value} value={value}>{formatMonth(value)}</option>
            ))}
          </Select>
        </div>
      </PageHeading>
      <div className="mb-5"><Alert>{error}</Alert></div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="mb-5 text-lg font-bold">Monthly Spending</h2>
          {loading ? <p className="text-muted">Loading...</p> : (
            <BarChart bars={weeks.map((value, index) => ({ label: `Week ${index + 1}`, value }))} />
          )}
        </Card>
        <Card>
          <h2 className="mb-5 text-lg font-bold">Category Breakdown</h2>
          {loading ? <p className="text-muted">Loading...</p> : slices.length === 0 ? (
            <p className="py-16 text-center text-muted">No expenses in {formatMonth(month)}.</p>
          ) : (
            <div className="flex flex-col items-center gap-8 sm:flex-row">
              <DonutChart slices={slices} size={190} />
              <CategoryLegend slices={slices} />
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        <StatCard tone="orange" icon={Utensils} label="Highest Spending">
          {top ? (
            <p className="flex flex-wrap items-baseline gap-x-2 text-xl font-bold">
              {top.name} <span className="text-brand-600">{formatMoney(top.value)}</span>
            </p>
          ) : <p className="text-xl font-bold">-</p>}
        </StatCard>
        <StatCard tone="orange" icon={Calendar} label="Average Daily Spending">
          <p className="text-xl font-bold">{formatMoney(Math.round(average))}</p>
        </StatCard>
        <StatCard tone="red" icon={up || change === null ? ChevronUp : ChevronDown} label="vs Last Month">
          <p className={`text-xl font-bold ${up ? "text-[#e5484d]" : "text-brand-600"}`}>
            {change === null ? "No data" : `${up ? "+" : ""}${change.toFixed(1)}%`}
          </p>
        </StatCard>
      </div>
    </>
  );
}
