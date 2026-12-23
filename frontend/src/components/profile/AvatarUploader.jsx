import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import { removeAvatar, uploadAvatar } from "../../api/profile";
import { checkImageFile } from "../../utils/validators";

// users can only replace their picture, admins can also remove it
export default function AvatarUploader() {
  const { user, isAdmin, updateUser } = useAuth();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleChoose(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const problem = checkImageFile(file);
    if (problem) return setError(problem);

    setBusy(true);
    setError("");
    try {
      const data = new FormData();
      data.append("avatar", file);
      const result = await uploadAvatar(data);
      updateUser({ avatar_path: result.user.avatar_path });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setBusy(true);
    setError("");
    try {
      await removeAvatar();
      updateUser({ avatar_path: null });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <Avatar user={user} size="xl" />
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleChoose} className="sr-only" aria-label="Choose a new profile picture" />
      <Button variant="outline" disabled={busy} onClick={() => input.current.click()} className="w-full">
        <Camera size={17} aria-hidden="true" />
        {busy ? "Uploading..." : "Change Photo"}
      </Button>
      {isAdmin && user.avatar_path && (
        <Button variant="danger" size="sm" disabled={busy} onClick={handleRemove} className="w-full">
          <Trash2 size={15} aria-hidden="true" /> Remove photo
        </Button>
      )}
      <Alert>{error}</Alert>
    </div>
  );
}
