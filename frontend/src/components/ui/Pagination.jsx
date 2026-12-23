import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pageSize, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const box =
    "flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-sm font-medium disabled:opacity-40";

  return (
    <div className="flex flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row">
      <p className="text-sm text-muted">
        Showing {from}-{to} of {total}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={box} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            type="button"
            onClick={() => onChange(number)}
            aria-current={number === page ? "page" : undefined}
            className={`${box} ${number === page ? "!border-brand-500 !bg-brand-500 text-white" : ""}`}
          >
            {number}
          </button>
        ))}
        <button type="button" className={box} disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
