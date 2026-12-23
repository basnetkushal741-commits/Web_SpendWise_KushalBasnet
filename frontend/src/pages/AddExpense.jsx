import { useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import ExpenseForm from "../components/expenses/ExpenseForm";
import { createExpense, uploadReceipt } from "../api/expense";

export default function AddExpense() {
  const navigate = useNavigate();

  async function handleSubmit(data, receipt) {
    const expense = await createExpense(data);
    let notice = "Expense added";
    if (receipt) {
      try {
        await uploadReceipt(expense.id, receipt);
      } catch (err) {
        notice = `Expense added, but the receipt was not saved: ${err.message}`;
      }
    }
    navigate("/expenses", { state: { notice } });
  }

  return (
    <Card className="w-full !p-6 sm:!p-8">
      <h1 className="text-[28px] font-bold tracking-tight">Add New Expense</h1>
      <p className="mt-1 mb-6 text-[15px] text-muted">Fill in the details below to add an expense.</p>
      <ExpenseForm submitLabel="Add Expense" onSubmit={handleSubmit} />
    </Card>
  );
}
