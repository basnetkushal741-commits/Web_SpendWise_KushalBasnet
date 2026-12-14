import { useState } from "react";
import { Link } from "react-router-dom";
import CategoryBadge from "./CategoryBadge";
import Button from "../ui/Button";
import { formatDate, formatMoney } from "../../utils/format";

// owner can edit, owner or admin can delete (same rules as the backend)
export default function ExpenseTable({ expenses, currentUser, showOwner, onDelete }) {
  const [confirmId, setConfirmId] = useState(null);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-170 text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Title</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Date</th>
              {showOwner && <th className="px-5 py-3 font-medium">Owner</th>}
              <th className="px-5 py-3 text-right font-medium">Amount</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => {
              const isOwner = expense.user_id === currentUser.id;
              const canDelete = isOwner || currentUser.role === "admin";
              return (
                <tr key={expense.id} className="border-t border-slate-100">
                  <td className="px-5 py-4">
                    <p className="font-semibold">{expense.title}</p>
                    {expense.note && (
                      <p className="text-xs text-slate-500">{expense.note}</p>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <CategoryBadge name={expense.category} />
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                    {formatDate(expense.expense_date)}
                  </td>
                  {showOwner && (
                    <td className="px-5 py-4 text-slate-600">
                      {expense.user_name}
                    </td>
                  )}
                  <td className="px-5 py-4 text-right font-bold whitespace-nowrap">
                    {formatMoney(expense.amount)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {confirmId === expense.id ? (
                        <>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setConfirmId(null);
                              onDelete(expense.id);
                            }}
                          >
                            Confirm
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setConfirmId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          {isOwner && (
                            <Button
                              as={Link}
                              to={`/expenses/${expense.id}/edit`}
                              size="sm"
                              variant="outline"
                            >
                              Edit
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600"
                              onClick={() => setConfirmId(expense.id)}
                            >
                              Delete
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
