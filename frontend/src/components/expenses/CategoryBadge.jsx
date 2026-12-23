import Badge from "../ui/Badge";
import { useCategories } from "../../hooks/useCategories";

export default function CategoryBadge({ name }) {
  const { colorOf } = useCategories();
  return <Badge color={colorOf(name)}>{name}</Badge>;
}
