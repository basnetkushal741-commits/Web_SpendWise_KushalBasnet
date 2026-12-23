import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import ExpenseForm from "../components/expenses/ExpenseForm";
import Forbidden from "./Forbidden";
import { useAuth } from "../hooks/useAuth";
import { getExpenseById, removeReceipt, updateExpense, uploadReceipt } from "../api/expense";

export default function EditExpense() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [expense, setExpense] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);

  useEffect(() => {
    getExpenseById(id)
      .then(setExpense)
      .catch((err) => {
        setStatus(err.status);
        setError(err.message);
      });
  }, [id]);

  async function handleSubmit(data, receipt) {
    await updateExpense(id, data);
    if (receipt) await uploadReceipt(id, receipt);
    navigate(`/expenses/${id}`, { state: { notice: "Expense updated" } });
  }

  if (status === 403) return <Forbidden />;
  // only the owner may edit (admins can delete but not edit)
  if (expense && expense.user_id !== user.id) return <Forbidden />;

  return (
    <Card className="w-full !p-6 sm:!p-8">
      <h1 className="text-[28px] font-bold tracking-tight">Edit Expense</h1>
      <p className="mt-1 mb-6 text-[15px] text-muted">Change the details and save.</p>
      <Alert>{error}</Alert>
      {!expense && !error && <p className="text-muted">Loading...</p>}
      {expense && (
        <ExpenseForm
          initial={expense}
          submitLabel="Save Changes"
          onSubmit={handleSubmit}
          onRemoveReceipt={() => removeReceipt(id)}
        />
      )}
    </Card>
  );
}
