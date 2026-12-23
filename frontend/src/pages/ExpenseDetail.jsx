import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Calendar, ChevronLeft, ExternalLink, Pencil, Tag, Trash2, Wallet } from "lucide-react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import CategoryBadge from "../components/expenses/CategoryBadge";
import CategoryIcon from "../components/expenses/CategoryIcon";
import { useAuth } from "../hooks/useAuth";
import { deleteExpense, fetchReceiptBlob, getExpenseById } from "../api/expense";
import { formatDate, formatMoney } from "../utils/format";

function Tile({ icon: Icon, label, children }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-[#f8faf9] px-5 py-4">
      <Icon size={22} className="shrink-0 text-brand-500" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate text-lg font-bold">{children}</p>
      </div>
    </div>
  );
}

export default function ExpenseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [expense, setExpense] = useState(null);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null); // { url, isImage }
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const notice = location.state?.notice;

  useEffect(() => {
    let ignore = false;
    let blobUrl = "";
    getExpenseById(id)
      .then(async (data) => {
        if (ignore) return;
        setExpense(data);
        if (data.receipt_path) {
          try {
            const blob = await fetchReceiptBlob(id);
            blobUrl = URL.createObjectURL(blob);
            if (!ignore) setReceipt({ url: blobUrl, isImage: blob.type.startsWith("image/") });
          } catch {
            // the details still show without the receipt
          }
        }
      })
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [id]);

  async function handleDelete() {
    setBusy(true);
    try {
      await deleteExpense(id);
      navigate(user.role === "admin" && expense.user_id !== user.id ? "/admin/expenses" : "/expenses", {
        state: { notice: "Expense deleted" },
      });
    } catch (err) {
      setError(err.message);
      setBusy(false);
      setConfirm(false);
    }
  }

  const back = user.role === "admin" ? "/admin/expenses" : "/expenses";
  const isOwner = expense && expense.user_id === user.id;

  return (
    <>
      <Link to={back} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
        <ChevronLeft size={16} aria-hidden="true" />
        Back to All
      </Link>
      <Alert>{error}</Alert>
      <Alert type="success">{notice}</Alert>
      {!expense && !error && <p className="text-muted">Loading...</p>}
      {expense && (
        <Card className="w-full !p-6 sm:!p-8">
          <h1 className="text-[26px] font-bold tracking-tight">Expense Details</h1>
          <div className="mt-5 flex items-center gap-4 border-b border-line pb-6">
            <CategoryIcon name={expense.category} size="lg" />
            <div className="min-w-0">
              <h2 className="truncate text-[28px] font-bold">{expense.title}</h2>
              <div className="mt-1"><CategoryBadge name={expense.category} /></div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Tile icon={Wallet} label="Amount">{formatMoney(expense.amount)}</Tile>
            <Tile icon={Calendar} label="Date">{formatDate(expense.expense_date)}</Tile>
            <Tile icon={Tag} label="Category">{expense.category}</Tile>
          </div>

          {user.role === "admin" && !isOwner && (
            <p className="mt-4 text-sm text-muted">Added by <b className="text-ink">{expense.user_name}</b></p>
          )}

          <div className="mt-4 rounded-xl bg-[#f8faf9] px-5 py-4">
            <p className="text-xs text-muted">Note</p>
            <p className="mt-1">{expense.note || "No note added."}</p>
          </div>

          {expense.receipt_path && (
            <div className="mt-4 rounded-xl bg-[#f8faf9] px-5 py-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted">Receipt</p>
                {receipt && (
                  <a href={receipt.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                    Open <ExternalLink size={14} aria-hidden="true" />
                  </a>
                )}
              </div>
              {receipt?.isImage && (
                <img src={receipt.url} alt={`Receipt for ${expense.title}`} className="mt-3 max-h-80 rounded-lg border border-line object-contain" />
              )}
              {receipt && !receipt.isImage && <p className="mt-2 text-sm">A PDF receipt is attached. Use Open to view it.</p>}
              {!receipt && <p className="mt-2 text-sm text-muted">Loading the receipt...</p>}
            </div>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {isOwner ? (
              <Button as={Link} to={`/expenses/${expense.id}/edit`} variant="outline">
                <Pencil size={17} aria-hidden="true" /> Edit
              </Button>
            ) : (
              <span className="hidden sm:block" />
            )}
            <Button variant="danger" onClick={() => setConfirm(true)}>
              <Trash2 size={17} aria-hidden="true" /> Delete
            </Button>
          </div>
        </Card>
      )}
      {confirm && (
        <ConfirmDialog
          title="Delete expense?"
          message="This expense and its receipt will be removed for good."
          busy={busy}
          onConfirm={handleDelete}
          onClose={() => setConfirm(false)}
        />
      )}
    </>
  );
}
