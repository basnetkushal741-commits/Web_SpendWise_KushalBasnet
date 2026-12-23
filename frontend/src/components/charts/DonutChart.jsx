import { formatMoney } from "../../utils/format";

// slices: [{ name, value, color }]. Drawn with SVG circles, no library.
export default function DonutChart({ slices, size = 210 }) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label="Spending by category">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#E2E8E4" strokeWidth="20" />
        {total > 0 &&
          slices.map((slice) => {
            const length = (slice.value / total) * circumference;
            const circle = (
              <circle
                key={slice.name}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="20"
                strokeDasharray={`${length} ${circumference}`}
                strokeDashoffset={-offset}
              />
            );
            offset += length;
            return circle;
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-bold text-ink">{formatMoney(total)}</span>
        <span className="text-xs text-muted">Total Spent</span>
      </div>
    </div>
  );
}
