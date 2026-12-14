import { useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { getUsers, updateUserRole } from "../api/user";
import { formatLongDate, formatMoney } from "../utils/format";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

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
      setUsers((current) =>
        current.map((item) =>
          item.id === target.id ? { ...item, role: updated.role } : item,
        ),
      );
      setNotice(`${target.name} is now ${updated.role}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader
        badge="Admin"
        title="Users"
        subtitle="Only admins can see this page and change roles."
      />
      <Container className="py-10">
        <div className="mb-4 flex flex-col gap-3">
          <Alert type="success">{notice}</Alert>
          <Alert>{error}</Alert>
        </div>
        {loading ? (
          <p className="text-slate-500">Loading users...</p>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-170 text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Joined</th>
                    <th className="px-5 py-3 text-right font-medium">Expenses</th>
                    <th className="px-5 py-3 text-right font-medium">Total spent</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-5 py-4">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-xs text-slate-500">{item.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            item.role === "admin"
                              ? "bg-brand-100 text-brand-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {item.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                        {formatLongDate(item.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {item.expense_count}
                      </td>
                      <td className="px-5 py-4 text-right font-bold whitespace-nowrap">
                        {formatMoney(item.total_spent)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={item.id === me.id}
                          onClick={() => handleRole(item)}
                        >
                          {item.role === "admin" ? "Make user" : "Make admin"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Container>
    </>
  );
}
