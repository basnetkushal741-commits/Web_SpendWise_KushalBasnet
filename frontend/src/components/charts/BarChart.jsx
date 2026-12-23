// bars: [{ label, value }]. Simple vertical bars with a grid.
export default function BarChart({ bars, height = 240 }) {
  const max = Math.max(...bars.map((bar) => bar.value), 0);
  // round the top of the scale up to a nice number: 2K, 4K, 6K...
  const step = max <= 0 ? 1000 : Math.pow(10, Math.floor(Math.log10(max)));
  const top = Math.max(Math.ceil(max / step) * step, step);
  const ticks = [top, (top * 2) / 3, top / 3, 0].map(Math.round);
  const short = (n) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}K` : String(n));

  return (
    <div className="flex gap-3" style={{ height }}>
      <div className="flex flex-col justify-between pb-7 text-xs text-muted">
        {ticks.map((tick) => (
          <span key={tick} className="leading-none">
            {short(tick)}
          </span>
        ))}
      </div>
      <div className="relative flex-1">
        <div className="absolute inset-x-0 top-1.5 bottom-7 flex flex-col justify-between">
          {ticks.map((tick) => (
            <div key={tick} className="border-t border-line" />
          ))}
        </div>
        <div className="absolute inset-x-0 top-1.5 bottom-0 flex items-end justify-around gap-3">
          {bars.map((bar) => (
            <div key={bar.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
              <div
                className="w-full max-w-[52px] rounded-t-lg bg-brand-500"
                style={{ height: `calc((100% - 1.75rem) * ${bar.value / top})`, minHeight: bar.value > 0 ? 4 : 0 }}
                title={`${bar.label}: ${bar.value}`}
              />
              <span className="mt-2 h-5 text-xs whitespace-nowrap text-muted">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
