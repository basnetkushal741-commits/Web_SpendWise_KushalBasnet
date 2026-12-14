import { Link } from "react-router-dom";
import Card from "../ui/Card";
import Button from "../ui/Button";
import CategoryBadge from "../expenses/CategoryBadge";
import { formatDate, formatMoney } from "../../utils/format";

export default function RecentExpenses({ expenses }) {
  return (
    <Card className="bg-white">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Recent expenses</h2>
        <Link
          to="/expenses"
          className="text-sm font-semibold text-brand-700 hover:underline"
        >
          View all
        </Link>
      </div>
      {expenses.length === 0 ? (
        <div className="mt-5 rounded-[14px] bg-slate-50 px-4 py-8 text-center">
          <p className="text-slate-500">You have not added any expense yet.</p>
          <div className="mt-4 flex justify-center">
            <Button as={Link} to="/expenses/new" size="sm">
              Add your first expense
            </Button>
          </div>
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {expenses.slice(0, 5).map((expense) => (
            <li
              key={expense.id}
              className="flex items-center justify-between gap-3 rounded-[14px] bg-slate-50 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">{expense.title}</p>
                <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                  <CategoryBadge name={expense.category} />
                  {formatDate(expense.expense_date)}
                </p>
              </div>
              <b className="whitespace-nowrap">{formatMoney(expense.amount)}</b>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
