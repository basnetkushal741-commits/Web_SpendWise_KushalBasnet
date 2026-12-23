const styles = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-brand-200 bg-brand-100 text-brand-700",
};

export default function Alert({ type = "error", children }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className={`rounded-lg border px-4 py-3 text-sm ${styles[type]}`}
    >
      {children}
    </div>
  );
}
