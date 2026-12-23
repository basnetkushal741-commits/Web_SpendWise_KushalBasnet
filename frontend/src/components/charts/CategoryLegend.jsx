export default function CategoryLegend({ slices }) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  return (
    <ul className="flex min-w-[170px] flex-1 flex-col gap-3">
      {slices.map((slice) => (
        <li key={slice.name} className="flex items-center gap-3 text-sm">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: slice.color }} />
          <span className="flex-1 truncate text-muted">{slice.name}</span>
          <span className="font-medium text-ink">
            {total ? ((slice.value / total) * 100).toFixed(1) : "0.0"}%
          </span>
        </li>
      ))}
    </ul>
  );
}
