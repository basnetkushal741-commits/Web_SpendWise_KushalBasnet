// white card with a soft shadow, like the cards in the design
export default function Card({ children, className = "" }) {
  const background = className.includes("bg-") ? "" : "bg-white";
  return (
    <div
      className={`rounded-[18px] p-5 shadow-[0_2px_10px_rgba(22,37,29,0.06)] sm:p-6 ${background} ${className}`}
    >
      {children}
    </div>
  );
}
