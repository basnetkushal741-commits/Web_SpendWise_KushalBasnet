export default function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-3xl border border-slate-200 bg-slate-50 p-8 ${className}`}
    >
      {children}
    </div>
  );
}
