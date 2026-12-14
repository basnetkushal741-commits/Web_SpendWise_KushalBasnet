import Card from "../ui/Card";
import { categoryColor } from "../../constants/categories";
import { formatMoney } from "../../utils/format";

export default function CategoryBreakdown({ expenses }) {
  const totals = {};
  expenses.forEach((expense) => {
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
  });
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const grandTotal = rows.reduce((sum, [, value]) => sum + value, 0);

  return (
    <Card className="bg-white">
      <h2 className="text-xl font-bold">Spending by category</h2>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-[14px] bg-slate-50 px-4 py-6 text-center text-slate-500">
          Add an expense to see your breakdown.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {rows.map(([name, value]) => (
            <li key={name}>
              <div className="flex justify-between text-sm">
                <span className="font-medium">{name}</span>
                <span className="text-slate-600">{formatMoney(value)}</span>
              </div>
              <div className="mt-1.5 h-2.5 rounded-full bg-slate-100">
                <div
                  className="h-2.5 rounded-full"
                  style={{
                    width: `${Math.max((value / grandTotal) * 100, 3)}%`,
                    backgroundColor: categoryColor(name),
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
