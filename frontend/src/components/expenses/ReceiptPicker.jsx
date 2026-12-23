import { useRef } from "react";
import { FileText, Paperclip, X } from "lucide-react";
import { checkReceiptFile } from "../../utils/validators";

// optional file input for an image or PDF
export default function ReceiptPicker({ file, onChange, error, onError, existing, onRemoveExisting }) {
  const input = useRef(null);

  function handleChoose(event) {
    const chosen = event.target.files[0];
    if (!chosen) return;
    const problem = checkReceiptFile(chosen);
    if (problem) {
      onChange(null);
      onError(problem);
      event.target.value = "";
      return;
    }
    onError("");
    onChange(chosen);
  }

  function clear() {
    onChange(null);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-ink">
        Receipt <span className="font-normal text-muted">(Optional, image or PDF)</span>
      </span>
      {existing && !file && (
        <div className="flex items-center gap-3 rounded-lg border border-line bg-page px-4 py-2.5 text-sm">
          <FileText size={18} className="text-brand-600" aria-hidden="true" />
          <span className="flex-1">A receipt is attached</span>
          <button type="button" onClick={onRemoveExisting} className="font-semibold text-red-600 hover:underline">
            Remove
          </button>
        </div>
      )}
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-brand-500 bg-brand-50 px-4 py-2.5 text-sm text-brand-700 hover:bg-brand-100">
        <Paperclip size={18} aria-hidden="true" />
        <span className="flex-1 truncate">
          {file ? file.name : existing ? "Replace the receipt" : "Attach a receipt"}
        </span>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={handleChoose} className="sr-only" />
        {file && (
          <button type="button" onClick={(event) => { event.preventDefault(); clear(); }} aria-label="Remove chosen file" className="text-muted hover:text-ink">
            <X size={16} />
          </button>
        )}
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
