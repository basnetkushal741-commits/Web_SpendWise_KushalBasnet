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
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? "true" : "false"}
        className={`min-h-12 w-full rounded-xl border bg-white px-4 text-base
text-slate-900 outline-none focus:border-brand-500 focus:ring-4
focus:ring-brand-100 ${
          error ? "border-red-500" : "border-slate-300"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
