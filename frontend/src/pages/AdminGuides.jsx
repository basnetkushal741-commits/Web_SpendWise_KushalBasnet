import { useEffect, useRef, useState } from "react";
import { FileText, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import PageHeading from "../components/layout/PageHeading";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Modal from "../components/ui/Modal";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import {
  RESOURCE_CATEGORIES,
  createResource,
  deleteResource,
  getResources,
  removeResourceFile,
  updateResource,
  uploadResourceFile,
} from "../api/resource";
import { checkDocumentFile, validateResource } from "../utils/validators";
import { formatLongDate } from "../utils/format";

function GuideModal({ guide, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: guide?.title ?? "",
    summary: guide?.summary ?? "",
    category: guide?.category ?? RESOURCE_CATEGORIES[0],
  });
  const [file, setFile] = useState(null);
  const [hasExistingFile, setHasExistingFile] = useState(Boolean(guide?.has_file));
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  }

  function handleFile(event) {
    const chosen = event.target.files[0];
    if (!chosen) return;
    const problem = checkDocumentFile(chosen);
    if (problem) {
      setFile(null);
      setFileError(problem);
      event.target.value = "";
      return;
    }
    setFileError("");
    setFile(chosen);
  }

  async function handleRemoveExisting() {
    setSaving(true);
    setServerError("");
    try {
      await removeResourceFile(guide.id);
      setHasExistingFile(false);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateResource(form);
    setErrors(found);
    if (Object.keys(found).length > 0 || fileError) return;

    setSaving(true);
    setServerError("");
    try {
      const payload = {
        title: form.title.trim(),
        summary: form.summary.trim(),
        category: form.category,
      };
      const saved = guide
        ? await updateResource(guide.id, payload)
        : await createResource(payload);
      let message = guide ? "Guide updated" : "Guide created";
      if (file) {
        try {
          await uploadResourceFile(saved.id, file);
          message += " with PDF attached";
        } catch (err) {
          message += `, but PDF upload failed: ${err.message}`;
        }
      }
      onSaved(message);
      onClose();
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title={guide ? "Edit Guide" : "Add Financial Guide"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>
        <Input
          label="Title"
          id="guide-title"
          name="title"
          placeholder="e.g. Semester Budget Checklist"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />
        <Select
          label="Category"
          id="guide-category"
          name="category"
          value={form.category}
          onChange={handleChange}
          error={errors.category}
        >
          {RESOURCE_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="guide-summary" className="text-sm font-semibold text-ink">
            Summary
          </label>
          <textarea
            id="guide-summary"
            name="summary"
            rows={3}
            placeholder="Briefly explain what students will learn from this guide."
            value={form.summary}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-white px-4 py-2.5 text-[15px] text-ink outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 ${
              errors.summary ? "border-red-500" : "border-line"
            }`}
          />
          {errors.summary && <p className="text-sm text-red-600">{errors.summary}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink">
            PDF attachment{" "}
            <span className="font-normal text-muted">(Optional, max 10 MB)</span>
          </span>
          {hasExistingFile && !file && (
            <div className="flex items-center gap-3 rounded-lg border border-line bg-page px-4 py-2.5 text-sm">
              <FileText size={18} className="shrink-0 text-brand-600" aria-hidden="true" />
              <span className="flex-1 truncate">{guide.file_name || "Attached PDF"}</span>
              <button
                type="button"
                disabled={saving}
                onClick={handleRemoveExisting}
                className="font-semibold text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          )}
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-brand-500 bg-brand-50 px-4 py-2.5 text-sm text-brand-700 hover:bg-brand-100">
            <Upload size={18} aria-hidden="true" />
            <span className="flex-1 truncate">
              {file
                ? file.name
                : hasExistingFile
                  ? "Replace the PDF"
                  : "Upload a PDF file"}
            </span>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFile}
              className="sr-only"
            />
            {file && (
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  setFile(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                aria-label="Remove chosen PDF"
                className="text-muted hover:text-ink"
              >
                <X size={16} />
              </button>
            )}
          </label>
          {fileError && <p className="text-sm text-red-600">{fileError}</p>}
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : guide ? "Save Changes" : "Create Guide"}
        </Button>
      </form>
    </Modal>
  );
}

export default function AdminGuides() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // "new" or guide
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    getResources()
      .then((data) => !ignore && setGuides(data))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  function onSaved(message) {
    setNotice(message);
    setError("");
    setReloadKey((key) => key + 1);
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteResource(toDelete.id);
      setGuides((current) => current.filter((item) => item.id !== toDelete.id));
      setNotice("Guide deleted");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  const head = "px-5 py-3.5 text-left text-[13px] font-medium text-muted";

  return (
    <>
      <PageHeading
        title="Manage Guides"
        subtitle="Create budgeting guides and upload downloadable PDFs for users."
      >
        <Button onClick={() => setModal("new")}>
          <Plus size={18} aria-hidden="true" /> Add Guide
        </Button>
      </PageHeading>

      <div className="mb-4 flex flex-col gap-3">
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
      </div>

      <div className="overflow-hidden rounded-[18px] bg-white shadow-[0_2px_10px_rgba(22,37,29,0.06)]">
        {loading ? (
          <p className="p-8 text-muted">Loading guides...</p>
        ) : guides.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-lg font-semibold">No guides yet</p>
            <p className="mt-1 text-muted">
              Add your first financial guide and attach a PDF worksheet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead className="bg-[#f8faf9]">
                <tr>
                  <th className={head}>Guide</th>
                  <th className={head}>Category</th>
                  <th className={head}>PDF</th>
                  <th className={head}>Added</th>
                  <th className={`${head} !text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {guides.map((guide) => (
                  <tr key={guide.id} className="border-t border-line">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{guide.title}</p>
                      <p className="max-w-md truncate text-xs text-muted">
                        {guide.summary}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700">
                        {guide.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {guide.has_file ? (
                        <span className="inline-flex items-center gap-1.5 text-brand-700">
                          <FileText size={15} aria-hidden="true" />
                          <span className="max-w-[160px] truncate">
                            {guide.file_name || "Attached"}
                          </span>
                        </span>
                      ) : (
                        <span className="text-muted">None</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-muted">
                      {formatLongDate(guide.created_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setModal(guide)}
                          aria-label={`Edit ${guide.title}`}
                          className="rounded p-1.5 text-[#3b82f6] hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setToDelete(guide)}
                          aria-label={`Delete ${guide.title}`}
                          className="rounded p-1.5 text-[#e5484d] hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <GuideModal
          guide={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
          onSaved={onSaved}
        />
      )}
      {toDelete && (
        <ConfirmDialog
          title="Delete guide?"
          message={`"${toDelete.title}" and any attached PDF will be removed permanently.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}
