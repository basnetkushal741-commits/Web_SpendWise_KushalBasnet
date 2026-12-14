// pass your own bg-* class to change the background, otherwise it is slate-50
export default function Card({ children, className = "" }) {
  const background = className.includes("bg-") ? "" : "bg-slate-50";
  return (
    <div
      className={`rounded-3xl border border-slate-200 p-6 sm:p-8 ${background} ${className}`}
    >
      {children}
    </div>
  );
}
