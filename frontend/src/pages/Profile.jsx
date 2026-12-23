import { useState } from "react";
import { Calendar, Mail, Pencil, User } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import AvatarUploader from "../components/profile/AvatarUploader";
import EditProfileModal from "../components/profile/EditProfileModal";
import ChangePasswordModal from "../components/profile/ChangePasswordModal";
import DeleteAccountModal from "../components/profile/DeleteAccountModal";
import { useAuth } from "../hooks/useAuth";
import { formatLongDate, formatTime } from "../utils/format";

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-muted">{label}</p>
      <div className="flex min-h-12 items-center gap-3 rounded-lg border border-line bg-[#f8faf9] px-4 text-[15px]">
        <Icon size={18} className="shrink-0 text-brand-500" aria-hidden="true" />
        <span className="min-w-0 truncate">{children}</span>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, isAdmin } = useAuth();
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState("");

  return (
    <>
      <PageHeading title="My Profile" subtitle="Manage your account information." />
      <div className="mb-5"><Alert type="success">{notice}</Alert></div>

      <div className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_2fr]">
        <Card className="flex flex-col items-center !p-8 text-center">
          <AvatarUploader />
          <h2 className="mt-5 text-xl font-bold">{user.name}</h2>
          <p className="mt-2 text-sm text-muted capitalize">
            {isAdmin ? "Admin" : "Student"} • Member since {new Date(user.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
          </p>
        </Card>

        <Card className="!p-6 sm:!p-8">
          <h2 className="text-xl font-bold">Account Information</h2>
          <div className="mt-5 flex flex-col gap-4">
            <Field label="Full Name" icon={User}>{user.name}</Field>
            <Field label="Email Address" icon={Mail}>{user.email}</Field>
            <Field label="Join Date" icon={Calendar}>{formatLongDate(user.created_at)} at {formatTime(user.created_at)}</Field>
            <Field label="Role" icon={User}><span className="capitalize">{user.role}</span></Field>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Button onClick={() => setModal("edit")}>
              <Pencil size={17} aria-hidden="true" /> Edit Profile
            </Button>
            <Button variant="outline" onClick={() => setModal("password")}>Change Password</Button>
          </div>
        </Card>
      </div>

      {!isAdmin && (
        <Card className="mt-6 border border-red-200 !p-6">
          <h2 className="text-lg font-bold text-red-700">Delete account</h2>
          <p className="mt-1 text-sm text-muted">
            This removes your profile, expenses, budgets and uploaded files for good.
          </p>
          <Button variant="danger" size="sm" className="mt-4" onClick={() => setModal("delete")}>
            Delete my account
          </Button>
        </Card>
      )}

      {modal === "edit" && <EditProfileModal onClose={() => setModal(null)} onSaved={setNotice} />}
      {modal === "password" && <ChangePasswordModal onClose={() => setModal(null)} onSaved={setNotice} />}
      {modal === "delete" && <DeleteAccountModal onClose={() => setModal(null)} />}
    </>
  );
}
