import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ClipboardList, Target, Users } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Card from "../components/ui/Card";
import Alert from "../components/ui/Alert";
import Avatar from "../components/ui/Avatar";
import { getUsers } from "../api/user";
import { getGoals } from "../api/goal";
import { getResources } from "../api/resource";
import { formatLongDate } from "../utils/format";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [goalsCount, setGoalsCount] = useState(0);
  const [guidesCount, setGuidesCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getUsers(), getGoals({ scope: "all" }), getResources()])
      .then(([userList, goalList, guideList]) => {
        setUsers(userList);
        setGoalsCount(goalList.length);
        setGuidesCount(guideList.length);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const totalExpenses = users.reduce((sum, user) => sum + user.expense_count, 0);
  const recent = [...users].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

  return (
    <>
      <PageHeading title="Admin Dashboard" subtitle="Manage your platform, users, and resources." />
      <div className="mb-5"><Alert>{error}</Alert></div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[18px] bg-[#e3eefb] px-6 py-5 text-[#2d5fbf]">
          <div className="flex items-center gap-2 text-sm font-medium"><Users size={18} aria-hidden="true" /> Total Users</div>
          <p className="mt-3 text-[34px] leading-none font-bold">{loading ? "-" : users.length}</p>
        </div>
        <div className="rounded-[18px] bg-[#ddf4e4] px-6 py-5 text-[#17874a]">
          <div className="flex items-center gap-2 text-sm font-medium"><ClipboardList size={18} aria-hidden="true" /> Total Expenses</div>
          <p className="mt-3 text-[34px] leading-none font-bold">{loading ? "-" : totalExpenses}</p>
        </div>
        <Link to="/admin/goals" className="rounded-[18px] bg-[#fdebd3] px-6 py-5 text-[#c96a14] transition-transform hover:-translate-y-0.5">
          <div className="flex items-center gap-2 text-sm font-medium"><Target size={18} aria-hidden="true" /> Savings Goals</div>
          <p className="mt-3 text-[34px] leading-none font-bold">{loading ? "-" : goalsCount}</p>
        </Link>
        <Link to="/admin/guides" className="rounded-[18px] bg-[#ede9fe] px-6 py-5 text-[#5b3fb3] transition-transform hover:-translate-y-0.5">
          <div className="flex items-center gap-2 text-sm font-medium"><BookOpen size={18} aria-hidden="true" /> PDF Guides</div>
          <p className="mt-3 text-[34px] leading-none font-bold">{loading ? "-" : guidesCount}</p>
        </Link>
      </div>

      <Card className="mt-6 overflow-hidden !p-0">
        <h2 className="px-6 pt-5 pb-4 text-lg font-bold">Recent Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-[#f8faf9] text-muted">
              <tr>
                <th className="px-6 py-3 text-left font-medium">User</th>
                <th className="px-6 py-3 text-left font-medium">Email</th>
                <th className="px-6 py-3 text-left font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((user) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} size="md" />
                      <span className="font-semibold">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-muted">{user.email}</td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-muted">{formatLongDate(user.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link to="/admin/users" className="flex items-center justify-end gap-1.5 border-t border-line px-6 py-3.5 text-sm font-semibold text-brand-600 hover:underline">
          View All <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </Card>
    </>
  );
}
