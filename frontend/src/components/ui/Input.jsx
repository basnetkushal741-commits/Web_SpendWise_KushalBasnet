export default function Input({
  label,
  id,
  error,
  hint,
  className = "",
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? "true" : "false"}
        className={`min-h-12 w-full rounded-xl border bg-white px-4 text-base
text-slate-900 outline-none placeholder:text-slate-400
focus:border-brand-500 focus:ring-4 focus:ring-brand-100 ${
          error ? "border-red-500" : "border-slate-300"
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="text-sm text-slate-500">{hint}</p>
      )}
    </div>
  );
}
