import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import CategoryBadge from "./CategoryBadge";
import { formatDate, formatMoney } from "../../utils/format";

// owner can edit, owner or admin can delete (same rules as the backend)
export default function ExpenseTable({ expenses, startNumber, currentUser, showOwner, onDelete }) {
  const head = "px-5 py-3.5 text-left text-[13px] font-medium text-muted";
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-[#f8faf9]">
          <tr>
            <th className={head}>#</th>
            <th className={head}>Name</th>
            <th className={head}>Category</th>
            <th className={head}>Amount</th>
            <th className={head}>Date</th>
            {showOwner && <th className={head}>Owner</th>}
            <th className={head}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense, index) => {
            const isOwner = expense.user_id === currentUser.id;
            const canDelete = isOwner || currentUser.role === "admin";
            return (
              <tr key={expense.id} className="border-t border-line">
                <td className="px-5 py-4 text-ink">{startNumber + index}</td>
                <td className="px-5 py-4 font-medium">
                  <Link to={`/expenses/${expense.id}`} className="hover:text-brand-600 hover:underline">
                    {expense.title}
                  </Link>
                </td>
                <td className="px-5 py-4">
                  <CategoryBadge name={expense.category} />
                </td>
                <td className="px-5 py-4 font-bold whitespace-nowrap">{formatMoney(expense.amount)}</td>
                <td className="px-5 py-4 whitespace-nowrap text-muted">{formatDate(expense.expense_date)}</td>
                {showOwner && <td className="px-5 py-4 text-muted">{expense.user_name}</td>}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {isOwner && (
                      <Link to={`/expenses/${expense.id}/edit`} aria-label={`Edit ${expense.title}`} className="rounded p-1 text-[#3b82f6] hover:bg-blue-50">
                        <Pencil size={18} />
                      </Link>
                    )}
                    {canDelete && (
                      <button type="button" onClick={() => onDelete(expense)} aria-label={`Delete ${expense.title}`} className="rounded p-1 text-[#e5484d] hover:bg-red-50">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
