import { useState } from "react";
import { Link } from "react-router-dom";
import { PlusCircle, Plus, Save } from "lucide-react";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import ReceiptPicker from "./ReceiptPicker";
import { validateExpense } from "../../utils/validators";
import { todayString } from "../../utils/format";
import { useCategories } from "../../hooks/useCategories";
import { useAuth } from "../../hooks/useAuth";

// used by the Add expense page and the Edit expense page
export default function ExpenseForm({ initial, submitLabel, onSubmit, onRemoveReceipt }) {
  const { categories } = useCategories();
  const { isAdmin } = useAuth();
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    amount: initial?.amount ?? "",
    category: initial?.category ?? "",
    expense_date: initial?.expense_date ?? todayString(),
    note: initial?.note ?? "",
  });
  const [receipt, setReceipt] = useState(null);
  const [hasReceipt, setHasReceipt] = useState(Boolean(initial?.receipt_path));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  }

  async function handleRemoveReceipt() {
    try {
      await onRemoveReceipt();
      setHasReceipt(false);
    } catch (err) {
      setServerError(err.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");
    const found = validateExpense(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await onSubmit(
        {
          title: form.title.trim(),
          amount: Number(form.amount),
          category: form.category,
          expense_date: form.expense_date,
          note: form.note.trim(),
        },
        receipt,
      );
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  const SubmitIcon = initial ? Save : PlusCircle;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <Alert>{serverError}</Alert>
      <Input label="Expense Name" id="title" name="title" placeholder="e.g. Lunch" value={form.title} onChange={handleChange} error={errors.title} />
      <Input label="Amount (Rs.)" id="amount" name="amount" type="number" inputMode="decimal" step="0.01" min="0" placeholder="e.g. 250" value={form.amount} onChange={handleChange} error={errors.amount} />

      <div className="flex items-end gap-3">
        <div className="flex-1">
          <Select label="Category" id="category" name="category" value={form.category} onChange={handleChange} error={errors.category}>
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </Select>
        </div>
        {isAdmin && (
          <Button as={Link} to="/admin/categories" aria-label="Manage categories" className="!min-h-11 !px-3.5">
            <Plus size={20} />
          </Button>
        )}
      </div>

      <Input label="Date" id="expense_date" name="expense_date" type="date" max={todayString()} value={form.expense_date} onChange={handleChange} error={errors.expense_date} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-semibold text-ink">
          Note <span className="font-normal text-muted">(Optional)</span>
        </label>
        <textarea
          id="note"
          name="note"
          rows={4}
          placeholder="e.g. Had lunch with friends..."
          value={form.note}
          onChange={handleChange}
          className={`w-full resize-y rounded-lg border bg-white px-4 py-3 text-[15px] outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 ${errors.note ? "border-red-500" : "border-line"}`}
        />
        {errors.note && <p className="text-sm text-red-600">{errors.note}</p>}
      </div>

      <ReceiptPicker
        file={receipt}
        onChange={setReceipt}
        error={errors.receipt}
        onError={(message) => setErrors({ ...errors, receipt: message })}
        existing={hasReceipt}
        onRemoveExisting={handleRemoveReceipt}
      />

      <Button type="submit" disabled={saving} className="w-full">
        <SubmitIcon size={18} aria-hidden="true" />
        {saving ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
