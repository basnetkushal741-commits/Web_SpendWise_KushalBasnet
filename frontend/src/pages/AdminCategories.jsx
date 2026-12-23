import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useCategories } from "../hooks/useCategories";
import { createCategory, deleteCategory, updateCategory } from "../api/category";
import { validateCategory } from "../utils/validators";

function CategoryModal({ category, onClose, onSaved }) {
  const [form, setForm] = useState({ name: category?.name ?? "", color: category?.color ?? "#1E9E57" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateCategory(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    setServerError("");
    try {
      const data = { name: form.name.trim(), color: form.color };
      if (category) await updateCategory(category.id, data);
      else await createCategory(data);
      await onSaved(category ? "Category updated" : "Category added");
      onClose();
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title={category ? "Edit Category" : "Add Category"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>
        <Input label="Name" id="cat-name" placeholder="e.g. Gifts" value={form.name} onChange={(event) => { setForm({ ...form, name: event.target.value }); setErrors({ ...errors, name: "" }); }} error={errors.name} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="cat-color" className="text-sm font-semibold">Colour</label>
          <div className="flex items-center gap-3">
            <input id="cat-color" type="color" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value.toUpperCase() })} className="h-11 w-16 cursor-pointer rounded-lg border border-line bg-white p-1" />
            <code className="text-sm text-muted">{form.color}</code>
          </div>
          {errors.color && <p className="text-sm text-red-600">{errors.color}</p>}
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Category"}</Button>
      </form>
    </Modal>
  );
}

export default function AdminCategories() {
  const { categories, reload } = useCategories();
  const [modal, setModal] = useState(null); // "new" or a category
  const [toDelete, setToDelete] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function saved(message) {
    setNotice(message);
    setError("");
    await reload();
  }

  async function confirmDelete() {
    try {
      await deleteCategory(toDelete.id);
      await saved("Category deleted");
    } catch (err) {
      setNotice("");
      setError(err.message);
    } finally {
      setToDelete(null);
    }
  }

  const head = "px-5 py-3.5 text-left text-[13px] font-medium text-muted";

  return (
    <>
      <PageHeading title="Manage Categories" subtitle="These categories are used for expenses and budgets.">
        <Button onClick={() => setModal("new")}>
          <Plus size={18} aria-hidden="true" /> Add Category
        </Button>
      </PageHeading>
      <div className="mb-4 flex flex-col gap-3">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>
      <div className="overflow-hidden rounded-[18px] bg-white shadow-[0_2px_10px_rgba(22,37,29,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-[#f8faf9]">
              <tr>
                <th className={head}>Category</th>
                <th className={`${head} !text-right`}>Expenses</th>
                <th className={`${head} !text-right`}>Budgets</th>
                <th className={`${head} !text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id} className="border-t border-line">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="h-5 w-5 rounded-md" style={{ backgroundColor: category.color }} />
                      <span className="font-semibold">{category.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">{category.expense_count}</td>
                  <td className="px-5 py-3.5 text-right">{category.budget_count}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-3">
                      <button type="button" onClick={() => setModal(category)} aria-label={`Edit ${category.name}`} className="rounded p-1 text-[#3b82f6] hover:bg-blue-50"><Pencil size={18} /></button>
                      <button type="button" onClick={() => setToDelete(category)} aria-label={`Delete ${category.name}`} className="rounded p-1 text-[#e5484d] hover:bg-red-50"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {modal && (
        <CategoryModal category={modal === "new" ? null : modal} onClose={() => setModal(null)} onSaved={saved} />
      )}
      {toDelete && (
        <ConfirmDialog
          title="Delete category?"
          message={`"${toDelete.name}" will be removed. A category that is still used by expenses or budgets cannot be deleted.`}
          onConfirm={confirmDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}
