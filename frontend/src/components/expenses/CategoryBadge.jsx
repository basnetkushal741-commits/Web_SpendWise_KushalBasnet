import { categoryColor } from "../../constants/categories";

export default function CategoryBadge({ name }) {
  return (
    <span
      className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-slate-800"
      style={{ backgroundColor: categoryColor(name) }}
    >
      {name}
    </span>
  );
}
