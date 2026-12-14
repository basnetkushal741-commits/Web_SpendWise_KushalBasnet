import { useNavigate } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import ExpenseForm from "../components/expenses/ExpenseForm";
import { createExpense } from "../api/expense";

export default function AddExpense() {
  const navigate = useNavigate();

  async function handleSubmit(data) {
    await createExpense(data);
    navigate("/expenses", { state: { notice: "Expense added" } });
  }

  return (
    <>
      <PageHeader
        badge="New expense"
        title="Add expense"
        subtitle="Write down what you spent so you can track it later."
      />
      <Container className="py-10">
        <Card className="mx-auto max-w-2xl bg-white">
          <ExpenseForm submitLabel="Add expense" onSubmit={handleSubmit} />
        </Card>
      </Container>
    </>
  );
}
