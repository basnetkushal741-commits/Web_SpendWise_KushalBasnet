import { useState } from "react";
import { Link } from "react-router-dom";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { CATEGORY_NAMES } from "../../constants/categories";
import { validateExpense } from "../../utils/validators";
import { todayString } from "../../utils/format";

// used by both the Add expense page and the Edit expense page
export default function ExpenseForm({ initial, submitLabel, onSubmit }) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    amount: initial?.amount ?? "",
    category: initial?.category ?? "",
    expense_date: initial?.expense_date ?? todayString(),
    note: initial?.note ?? "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const found = validateExpense(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        amount: Number(form.amount),
        category: form.category,
        expense_date: form.expense_date,
        note: form.note.trim(),
      });
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <Alert>{serverError}</Alert>
      <Input
        label="Title"
        id="title"
        name="title"
        placeholder="e.g. Lunch at campus canteen"
        value={form.title}
        onChange={handleChange}
        error={errors.title}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Amount (Rs.)"
          id="amount"
          name="amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={form.amount}
          onChange={handleChange}
          error={errors.amount}
        />
        <Select
          label="Category"
          id="category"
          name="category"
          value={form.category}
          onChange={handleChange}
          error={errors.category}
        >
          <option value="">Select a category</option>
          {CATEGORY_NAMES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </Select>
      </div>
      <Input
        label="Date"
        id="expense_date"
        name="expense_date"
        type="date"
        max={todayString()}
        value={form.expense_date}
        onChange={handleChange}
        error={errors.expense_date}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium text-slate-700">
          Note <span className="text-slate-400">(optional)</span>
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          placeholder="Anything you want to remember"
          value={form.note}
          onChange={handleChange}
          className={`w-full rounded-xl border bg-white px-4 py-3 text-base outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 ${
            errors.note ? "border-red-500" : "border-slate-300"
          }`}
        />
        {errors.note && <p className="text-sm text-red-600">{errors.note}</p>}
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button as={Link} to="/expenses" variant="outline">
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
