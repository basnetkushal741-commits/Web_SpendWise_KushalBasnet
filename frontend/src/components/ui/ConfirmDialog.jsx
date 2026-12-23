import Modal from "./Modal";
import Button from "./Button";

export default function ConfirmDialog({ title, message, confirmLabel = "Delete", busy, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-muted">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="neutral" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="dangerSolid" onClick={onConfirm} disabled={busy}>
          {busy ? "Working..." : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
