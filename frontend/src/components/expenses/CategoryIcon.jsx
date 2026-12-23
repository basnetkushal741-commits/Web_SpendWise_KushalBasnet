import { Receipt, Tag, Utensils } from "lucide-react";
import { useCategories } from "../../hooks/useCategories";

// the small coloured square next to an expense
export default function CategoryIcon({ name, size = "md" }) {
  const { colorOf } = useCategories();
  const color = colorOf(name);
  const Icon = name === "Food" ? Utensils : name === "Other" ? Tag : Receipt;
  const box = size === "lg" ? "h-[66px] w-[66px] rounded-2xl" : "h-[38px] w-[38px] rounded-[10px]";
  return (
    <span
      className={`flex shrink-0 items-center justify-center text-white ${box}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      <Icon size={size === "lg" ? 30 : 18} />
    </span>
  );
}
