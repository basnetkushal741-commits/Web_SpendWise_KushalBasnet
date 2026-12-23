import { useEffect, useState } from "react";
import { Check, Lightbulb, Pencil, Trash2, X } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useCategories } from "../hooks/useCategories";
import { createBudget, deleteBudget, getBudgets, updateBudget } from "../api/budget";
import { currentMonth, formatMoney, formatMonth, recentMonths } from "../utils/format";
import { validateBudget } from "../utils/validators";

export default function Budget() {
  const { categories, colorOf } = useCategories();
  const [month, setMonth] = useState(currentMonth());
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ category: "", amount: "" });
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    getBudgets({ month })
      .then((data) => !ignore && setBudgets(data))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [month, reloadKey]);

  const budgeted = budgets.reduce((sum, item) => sum + item.amount, 0);
  const spent = budgets.reduce((sum, item) => sum + item.spent, 0);
  const remaining = budgeted - spent;
  const percent = budgeted ? Math.round((spent / budgeted) * 100) : 0;
  const over = spent > budgeted && budgeted > 0;

  function resetForm() {
    setForm({ category: "", amount: "" });
    setEditingId(null);
    setErrors({});
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({ category: item.category, amount: String(item.amount) });
    setErrors({});
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    const found = validateBudget({ ...form, month });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const data = { category: form.category, month, amount: Number(form.amount) };
      if (editingId) await updateBudget(editingId, data);
      else await createBudget(data);
      setNotice(editingId ? "Budget updated" : "Budget saved");
      resetForm();
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    try {
      await deleteBudget(toDelete.id);
      setNotice("Budget deleted");
      if (editingId === toDelete.id) resetForm();
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setToDelete(null);
    }
  }

  return (
    <>
      <PageHeading title="Budget" subtitle="Plan and track your monthly spending limit.">
        <div className="w-full sm:w-52">
          <Select aria-label="Month" value={month} onChange={(event) => { setMonth(event.target.value); setLoading(true); resetForm(); }}>
            {recentMonths().map((value) => (
              <option key={value} value={value}>{formatMonth(value)}</option>
            ))}
          </Select>
        </div>
      </PageHeading>

      <div className="mb-5 flex flex-col gap-3">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="self-start !p-6 sm:!p-7">
          <h2 className="text-xl font-bold">{editingId ? "Edit Budget" : "Set Monthly Budget"}</h2>
          <p className="mt-1 mb-5 text-[15px] text-muted">Manage your spending limit for {formatMonth(month)}.</p>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <Select label="Category" id="budget-category" value={form.category} onChange={(event) => { setForm({ ...form, category: event.target.value }); setErrors({ ...errors, category: "" }); }} error={errors.category}>
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>{category.name}</option>
              ))}
            </Select>
            <Input label="Monthly Budget (Rs.)" id="budget-amount" type="number" inputMode="decimal" step="0.01" min="0" placeholder="e.g. 5000" value={form.amount} onChange={(event) => { setForm({ ...form, amount: event.target.value }); setErrors({ ...errors, amount: "" }); }} error={errors.amount} />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" disabled={saving} className="flex-1">
                {saving ? "Saving..." : editingId ? "Update Budget" : "Save Budget"}
              </Button>
              {editingId && (
                <Button type="button" variant="neutral" onClick={resetForm}>
                  <X size={17} aria-hidden="true" /> Cancel
                </Button>
              )}
            </div>
          </form>
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#e3eefb] px-4 py-3.5 text-sm text-[#2d5fbf]">
            <Lightbulb size={18} className="shrink-0" aria-hidden="true" />
            Tip: Set a realistic budget to stay on track every month.
          </div>
        </Card>

        <Card className="!p-6 sm:!p-7">
          <h2 className="text-xl font-bold">Budget Overview</h2>
          {loading ? (
            <p className="mt-5 text-muted">Loading...</p>
          ) : budgets.length === 0 ? (
            <p className="mt-5 rounded-xl bg-page px-4 py-8 text-center text-muted">
              No budget for {formatMonth(month)} yet. Set one on the left.
            </p>
          ) : (
            <>
              <div className="mt-5 flex items-end justify-between">
                <div>
                  <p className="text-sm text-[#e5484d]">Spent</p>
                  <p className="text-[26px] font-bold text-[#e5484d]">{formatMoney(spent)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-brand-600">{over ? "Over by" : "Remaining"}</p>
                  <p className={`text-[26px] font-bold ${over ? "text-[#e5484d]" : "text-brand-600"}`}>{formatMoney(Math.abs(remaining))}</p>
                </div>
              </div>
              <div className="mt-3 h-3.5 rounded-full bg-line" role="progressbar" aria-valuenow={Math.min(percent, 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Budget used">
                <div className={`h-3.5 rounded-full ${over ? "bg-[#e5484d]" : "bg-brand-500"}`} style={{ width: `${Math.min(percent, 100)}%` }} />
              </div>
              <p className="mt-2 text-right text-sm font-bold">{percent}%</p>
              <div className={`mt-3 flex items-center gap-3 rounded-xl border px-4 py-3.5 ${over ? "border-red-200 bg-red-50 text-red-700" : "border-brand-200 bg-brand-100 text-brand-700"}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${over ? "bg-[#e5484d]" : "bg-brand-500"}`}>
                  {over ? <X size={18} /> : <Check size={18} />}
                </span>
                <div>
                  <p className="font-semibold">{over ? "You are over your budget!" : "You are within your budget!"}</p>
                  <p className="text-sm">{over ? "Try to slow down this month." : "Keep going!"}</p>
                </div>
              </div>

              <h3 className="mt-6 mb-3 text-sm font-semibold text-muted">By category</h3>
              <ul className="flex flex-col gap-4">
                {budgets.map((item) => {
                  const used = Math.round((item.spent / item.amount) * 100);
                  return (
                    <li key={item.id}>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorOf(item.category) }} />
                        <span className="flex-1 font-medium">{item.category}</span>
                        <span className="text-sm text-muted">{formatMoney(item.spent)} / {formatMoney(item.amount)}</span>
                        <button type="button" onClick={() => startEdit(item)} aria-label={`Edit ${item.category} budget`} className="rounded p-1 text-[#3b82f6] hover:bg-blue-50"><Pencil size={16} /></button>
                        <button type="button" onClick={() => setToDelete(item)} aria-label={`Delete ${item.category} budget`} className="rounded p-1 text-[#e5484d] hover:bg-red-50"><Trash2 size={16} /></button>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-line">
                        <div className={`h-2 rounded-full ${used > 100 ? "bg-[#e5484d]" : "bg-brand-500"}`} style={{ width: `${Math.min(used, 100)}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Card>
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete budget?"
          message={`The ${toDelete.category} budget for ${formatMonth(toDelete.month)} will be removed.`}
          onConfirm={confirmDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}
