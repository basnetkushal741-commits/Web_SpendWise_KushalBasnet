import { ChevronDown } from "lucide-react";

export default function Select({
  label,
  id,
  error,
  className = "",
  children,
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? "true" : "false"}
          className={`min-h-11 w-full appearance-none rounded-lg border bg-white py-2.5 pr-10 pl-4
text-[15px] text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 ${
            error ? "border-red-500" : "border-line"
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted"
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
