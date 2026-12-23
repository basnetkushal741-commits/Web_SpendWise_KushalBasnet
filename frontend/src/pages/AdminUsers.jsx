import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { useAuth } from "../hooks/useAuth";
import { deleteUser, getUsers, updateUserRole } from "../api/user";
import { formatLongDate, formatMoney } from "../utils/format";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleRole(target) {
    const role = target.role === "admin" ? "user" : "admin";
    setError("");
    setNotice("");
    try {
      const updated = await updateUserRole(target.id, role);
      setUsers((current) => current.map((item) => (item.id === target.id ? { ...item, role: updated.role } : item)));
      setNotice(`${target.name} is now ${updated.role}`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    setError("");
    try {
      await deleteUser(toDelete.id);
      setUsers((current) => current.filter((item) => item.id !== toDelete.id));
      setNotice(`${toDelete.name} was deleted`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  const head = "px-5 py-3.5 text-left text-[13px] font-medium text-muted";

  return (
    <>
      <PageHeading title="Manage Users" subtitle="Change roles or remove accounts. Only admins can see this page." />
      <div className="mb-4 flex flex-col gap-3">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>
      <div className="overflow-hidden rounded-[18px] bg-white shadow-[0_2px_10px_rgba(22,37,29,0.06)]">
        {loading ? (
          <p className="p-8 text-muted">Loading users...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-[#f8faf9]">
                <tr>
                  <th className={head}>User</th>
                  <th className={head}>Role</th>
                  <th className={head}>Joined</th>
                  <th className={`${head} !text-right`}>Expenses</th>
                  <th className={`${head} !text-right`}>Total spent</th>
                  <th className={`${head} !text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item.id} className="border-t border-line">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar user={item} size="md" />
                        <div className="min-w-0">
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-xs text-muted">{item.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${item.role === "admin" ? "bg-brand-100 text-brand-700" : "bg-page text-muted"}`}>{item.role}</span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-muted">{formatLongDate(item.created_at)}</td>
                    <td className="px-5 py-3.5 text-right">{item.expense_count}</td>
                    <td className="px-5 py-3.5 text-right font-bold whitespace-nowrap">{formatMoney(item.total_spent)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Button size="sm" variant="neutral" disabled={item.id === me.id} onClick={() => handleRole(item)}>
                          {item.role === "admin" ? "Make user" : "Make admin"}
                        </Button>
                        <button
                          type="button"
                          disabled={item.id === me.id || item.role === "admin"}
                          onClick={() => setToDelete(item)}
                          aria-label={`Delete ${item.name}`}
                          className="rounded p-2 text-[#e5484d] hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {toDelete && (
        <ConfirmDialog
          title="Delete user?"
          message={`${toDelete.name} and all of their expenses, budgets and files will be deleted for good.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}
