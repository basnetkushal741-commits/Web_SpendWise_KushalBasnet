import Card from "../ui/Card";
import { formatLongDate, formatTime } from "../../utils/format";

function Detail({ label, children }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-200 py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="font-semibold text-slate-900">{children}</dd>
    </div>
  );
}

export default function ProfileCard({ user }) {
  return (
    <Card className="bg-white">
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-2xl font-bold text-white"
        >
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xl font-bold">{user.name}</p>
          <p className="truncate text-slate-500">{user.email}</p>
        </div>
      </div>
      <dl className="mt-5">
        <Detail label="Name">{user.name}</Detail>
        <Detail label="Role">
          <span className="rounded-full bg-brand-100 px-3 py-1 text-sm text-brand-700 capitalize">
            {user.role}
          </span>
        </Detail>
        <Detail label="Account created on">
          {formatLongDate(user.created_at)}
        </Detail>
        <Detail label="Account created at">{formatTime(user.created_at)}</Detail>
      </dl>
    </Card>
  );
}
