import { useState } from "react";
import { User } from "lucide-react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import { updateProfile } from "../../api/profile";
import { validateProfileName } from "../../utils/validators";

export default function EditProfileModal({ onClose, onSaved }) {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = validateProfileName(name);
    setError(problem);
    if (problem) return;
    setSaving(true);
    setServerError("");
    try {
      const result = await updateProfile(name.trim());
      updateUser({ name: result.user.name });
      onSaved("Profile updated");
      onClose();
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title="Edit Profile" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>
        <Input label="Full Name" id="edit-name" icon={User} value={name} onChange={(event) => { setName(event.target.value); setError(""); }} error={error} />
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
      </form>
    </Modal>
  );
}
