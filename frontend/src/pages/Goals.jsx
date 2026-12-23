import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Pencil, Plus, Target, Trash2 } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useAuth } from "../hooks/useAuth";
import {
  contributeToGoal,
  createGoal,
  deleteGoal,
  getGoals,
  updateGoal,
} from "../api/goal";
import { formatDate, formatMoney } from "../utils/format";
import { validateContribution, validateGoal } from "../utils/validators";
import savingsGoalsImg from "../assets/images/savings-goals.jpg";

function GoalModal({ goal, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: goal?.title ?? "",
    target_amount: goal ? String(goal.target_amount) : "",
    saved_amount: goal ? String(goal.saved_amount) : "0",
    deadline: goal?.deadline ?? "",
    note: goal?.note ?? "",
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
    const found = validateGoal(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError("");
    try {
      const payload = {
        title: form.title.trim(),
        target_amount: Number(form.target_amount),
        saved_amount: Number(form.saved_amount || 0),
        deadline: form.deadline || null,
        note: form.note.trim(),
      };
      if (goal) await updateGoal(goal.id, payload);
      else await createGoal(payload);
      onSaved(goal ? "Savings goal updated" : "Savings goal created");
      onClose();
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title={goal ? "Edit Savings Goal" : "New Savings Goal"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>
        <Input
          label="Goal title"
          id="goal-title"
          name="title"
          placeholder="e.g. New Laptop"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Target (Rs.)"
            id="goal-target"
            name="target_amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            placeholder="e.g. 50000"
            value={form.target_amount}
            onChange={handleChange}
            error={errors.target_amount}
          />
          <Input
            label="Saved so far (Rs.)"
            id="goal-saved"
            name="saved_amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={form.saved_amount}
            onChange={handleChange}
            error={errors.saved_amount}
          />
        </div>
        <Input
          label="Target date (Optional)"
          id="goal-deadline"
          name="deadline"
          type="date"
          value={form.deadline}
          onChange={handleChange}
          error={errors.deadline}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="goal-note" className="text-sm font-semibold text-ink">
            Note <span className="font-normal text-muted">(Optional)</span>
          </label>
          <textarea
            id="goal-note"
            name="note"
            rows={2}
            placeholder="Why are you saving for this?"
            value={form.note}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-white px-4 py-2.5 text-[15px] text-ink outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 ${
              errors.note ? "border-red-500" : "border-line"
            }`}
          />
          {errors.note && <p className="text-sm text-red-600">{errors.note}</p>}
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : goal ? "Save Changes" : "Create Goal"}
        </Button>
      </form>
    </Modal>
  );
}

function ContributeModal({ goal, onClose, onSaved }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = validateContribution(amount);
    if (problem) return setError(problem);

    setSaving(true);
    setError("");
    try {
      await contributeToGoal(goal.id, Number(amount));
      onSaved(`Added ${formatMoney(amount)} to "${goal.title}"`);
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title="Add Savings" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Adding to <b className="text-ink">{goal.title}</b> ({formatMoney(goal.saved_amount)} of{" "}
          {formatMoney(goal.target_amount)} saved).
        </p>
        <Input
          label="Amount to add (Rs.)"
          id="contribute-amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="e.g. 1500"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            setError("");
          }}
          error={error}
        />
        <Button type="submit" disabled={saving}>
          {saving ? "Adding..." : "Add to Goal"}
        </Button>
      </form>
    </Modal>
  );
}

// scope="all" lets admins inspect and delete users' savings goals
export default function Goals({ scope = "" }) {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null); // "new" or goal object
  const [contributing, setContributing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    getGoals({ scope })
      .then((data) => !ignore && setGoals(data))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [scope, reloadKey]);

  const totalTarget = goals.reduce((sum, goal) => sum + goal.target_amount, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.saved_amount, 0);
  const completedCount = goals.filter((goal) => goal.completed).length;

  function onSaved(message) {
    setNotice(message);
    setError("");
    setReloadKey((key) => key + 1);
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteGoal(toDelete.id);
      setGoals((current) => current.filter((goal) => goal.id !== toDelete.id));
      setNotice("Savings goal deleted");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <>
      <PageHeading
        title={scope === "all" ? "All Savings Goals" : "Savings Goals"}
        subtitle={
          scope === "all"
            ? "Track savings targets created across all student accounts."
            : "Set clear targets and build your savings one deposit at a time."
        }
      >
        {scope !== "all" && (
          <Button onClick={() => setModal("new")}>
            <Plus size={18} aria-hidden="true" /> New Goal
          </Button>
        )}
      </PageHeading>

      <div className="mb-5 flex flex-col gap-3">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>

      {/* editorial banner paired with real brand photography */}
      <div className="mb-6 grid overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_2px_10px_rgba(22,37,29,0.05)] md:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
          <span className="w-fit rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
            Savings Snapshot
          </span>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-muted">Total Saved</p>
              <p className="mt-1 text-xl font-bold text-brand-700 sm:text-2xl">
                {loading ? "-" : formatMoney(totalSaved)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted">Target Total</p>
              <p className="mt-1 text-xl font-bold sm:text-2xl">
                {loading ? "-" : formatMoney(totalTarget)}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-medium text-muted">Completed</p>
              <p className="mt-1 text-xl font-bold sm:text-2xl">
                {loading ? "-" : `${completedCount} / ${goals.length}`}
              </p>
            </div>
          </div>
          <p className="text-sm text-muted">
            Even small weekly deposits add up fast when your goal stays visible.
          </p>
        </div>
        <div className="relative min-h-48 overflow-hidden md:min-h-full">
          <img
            src={savingsGoalsImg}
            alt="Glass savings jar filled with coins beside a sprouting green plant"
            className="h-full w-full object-cover object-right"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-muted">Loading savings goals...</p>
      ) : goals.length === 0 ? (
        <Card className="py-14 text-center">
          <Target size={32} className="mx-auto text-brand-500" aria-hidden="true" />
          <h2 className="mt-3 text-xl font-bold">No savings goals yet</h2>
          <p className="mx-auto mt-1 max-w-md text-muted">
            {scope === "all"
              ? "Users have not created any savings goals yet."
              : "Start with a laptop fund, semester trip, or an emergency cushion."}
          </p>
          {scope !== "all" && (
            <div className="mt-6 flex justify-center">
              <Button onClick={() => setModal("new")}>
                <Plus size={18} aria-hidden="true" /> Create your first goal
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {goals.map((goal) => {
            const isOwner = goal.user_id === user.id;
            return (
              <Card key={goal.id} className="flex flex-col gap-4 border border-line/70 !p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-lg font-bold">{goal.title}</h2>
                      {goal.completed && (
                        <CheckCircle2
                          size={18}
                          className="shrink-0 text-brand-500"
                          aria-label="Goal completed"
                        />
                      )}
                    </div>
                    {scope === "all" && (
                      <p className="mt-0.5 text-xs text-muted">By {goal.user_name}</p>
                    )}
                    {goal.deadline && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                        <Calendar size={13} aria-hidden="true" />
                        Target: {formatDate(goal.deadline)}
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      goal.completed
                        ? "bg-brand-100 text-brand-700"
                        : "bg-page text-ink"
                    }`}
                  >
                    {goal.percent}%
                  </span>
                </div>

                <div>
                  <div className="mb-1.5 flex items-baseline justify-between text-sm">
                    <span className="font-bold text-brand-700">
                      {formatMoney(goal.saved_amount)}
                    </span>
                    <span className="text-muted">
                      of {formatMoney(goal.target_amount)}
                    </span>
                  </div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-line"
                    role="progressbar"
                    aria-valuenow={goal.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${goal.title} progress`}
                  >
                    <div
                      className="h-full rounded-full bg-brand-500 transition-all"
                      style={{ width: `${goal.percent}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    {goal.completed
                      ? "Target reached! Nice discipline."
                      : `${formatMoney(goal.remaining)} left to go`}
                  </p>
                </div>

                {goal.note && <p className="text-sm text-muted">{goal.note}</p>}

                <div className="mt-auto flex items-center gap-2 border-t border-line pt-4">
                  {isOwner && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => setContributing(goal)}
                    >
                      <Plus size={16} aria-hidden="true" /> Add savings
                    </Button>
                  )}
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => setModal(goal)}
                      aria-label={`Edit ${goal.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-[#3b82f6] hover:bg-blue-50"
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setToDelete(goal)}
                    aria-label={`Delete ${goal.title}`}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border border-line text-[#e5484d] hover:bg-red-50 ${
                      !isOwner ? "ml-auto" : ""
                    }`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {modal && (
        <GoalModal
          goal={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
          onSaved={onSaved}
        />
      )}
      {contributing && (
        <ContributeModal
          goal={contributing}
          onClose={() => setContributing(null)}
          onSaved={onSaved}
        />
      )}
      {toDelete && (
        <ConfirmDialog
          title="Delete savings goal?"
          message={`"${toDelete.title}" will be removed permanently.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}
