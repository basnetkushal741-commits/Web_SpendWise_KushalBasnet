const variants = {
  primary: "bg-brand-500 text-white hover:bg-brand-600",
  outline:
    "border border-brand-500 bg-white text-brand-600 hover:bg-brand-50",
  neutral: "border border-line bg-white text-ink hover:bg-page",
  danger: "border border-red-500 bg-white text-red-600 hover:bg-red-50",
  dangerSolid: "bg-red-600 text-white hover:bg-red-700",
  ghost: "text-slate-700 hover:bg-slate-100",
  light: "bg-white text-brand-700 hover:bg-brand-50",
};

const sizes = {
  md: "px-6 py-3 text-[15px]",
  sm: "px-4 py-2 text-sm",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg
font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
