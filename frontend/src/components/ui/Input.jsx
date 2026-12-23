import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// icon: a lucide icon shown on the left. Password inputs get an eye button.
export default function Input({
  label,
  id,
  error,
  hint,
  icon: Icon,
  type = "text",
  className = "",
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-muted"
          />
        )}
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? "true" : "false"}
          className={`min-h-11 w-full rounded-lg border bg-white py-2.5 text-[15px] text-ink
outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100
disabled:bg-page ${Icon ? "pl-11" : "pl-4"} ${isPassword ? "pr-11" : "pr-4"} ${
            error ? "border-red-500" : "border-line"
          } ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-muted hover:text-ink"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="text-sm text-muted">{hint}</p>
      )}
    </div>
  );
}
