const variants = {
  primary: "bg-brand-500 text-white hover:bg-brand-600",
  outline:
    "border-[1.5px] border-slate-300 bg-white text-slate-900 hover:bg-slate-50",
  ghost: "text-slate-700 hover:bg-slate-100",
  light: "bg-white text-brand-700 hover:bg-brand-50",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-11 items-center justify-center rounded-xl px-6 py-3.5
text-[15px] font-semibold transition-colors disabled:cursor-not-allowed
disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
