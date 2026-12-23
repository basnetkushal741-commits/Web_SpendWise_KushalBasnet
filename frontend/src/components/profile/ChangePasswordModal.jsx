import { useState } from "react";
import { Lock } from "lucide-react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { changePassword } from "../../api/profile";
import { validatePassword } from "../../utils/validators";

export default function ChangePasswordModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: "" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = {};
    if (!form.current) found.current = "Enter your current password";
    const problem = validatePassword(form.next);
    if (problem) found.next = problem;
    if (form.confirm !== form.next) found.confirm = "Passwords do not match";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setServerError("");
    try {
      await changePassword(form.current, form.next);
      onSaved("Password changed");
      onClose();
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title="Change Password" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>
        <Input label="Current password" id="current" name="current" type="password" icon={Lock} autoComplete="current-password" value={form.current} onChange={handleChange} error={errors.current} />
        <Input label="New password" id="next" name="next" type="password" icon={Lock} autoComplete="new-password" hint="At least 8 characters, with a letter and a number" value={form.next} onChange={handleChange} error={errors.next} />
        <Input label="Confirm new password" id="confirm" name="confirm" type="password" icon={Lock} autoComplete="new-password" value={form.confirm} onChange={handleChange} error={errors.confirm} />
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Change Password"}</Button>
      </form>
    </Modal>
  );
}
