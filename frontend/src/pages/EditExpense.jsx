import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import ExpenseForm from "../components/expenses/ExpenseForm";
import Forbidden from "./Forbidden";
import { useAuth } from "../hooks/useAuth";
import { getExpenseById, updateExpense } from "../api/expense";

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

  async function handleSubmit(data) {
    await updateExpense(id, data);
    navigate("/expenses", { state: { notice: "Expense updated" } });
  }

  if (status === 403) return <Forbidden />;
  // only the owner may edit (admins can delete but not edit)
  if (expense && expense.user_id !== user.id) return <Forbidden />;

  return (
    <>
      <PageHeader
        badge="Edit"
        title="Edit expense"
        subtitle="Change the details and save."
      />
      <Container className="py-10">
        <Card className="mx-auto max-w-2xl bg-white">
          <Alert>{error}</Alert>
          {!expense && !error && <p className="text-slate-500">Loading...</p>}
          {expense && (
            <ExpenseForm
              initial={expense}
              submitLabel="Save changes"
              onSubmit={handleSubmit}
            />
          )}
        </Card>
      </Container>
    </>
  );
}
