import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import { deleteAccount } from "../../api/profile";

export default function DeleteAccountModal({ onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!password) return setError("Enter your password to confirm");
    setBusy(true);
    setError("");
    try {
      await deleteAccount(password);
      // the cookie is already cleared by the server, this resets the app state
      await logout().catch(() => {});
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Delete account?" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <p className="text-muted">
          Your profile, expenses, budgets and uploaded files will be deleted for good. This cannot be undone.
        </p>
        <Alert>{error}</Alert>
        <Input label="Your password" id="delete-password" type="password" icon={Lock} autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="neutral" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="dangerSolid" disabled={busy}>{busy ? "Deleting..." : "Delete my account"}</Button>
        </div>
      </form>
    </Modal>
  );
}
